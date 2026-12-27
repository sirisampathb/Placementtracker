import React, { useEffect, useState } from 'react';
import { applicationStatuses, filterApplications, validateCompanyName } from './applicationHelpers.js';

async function getResponseData(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'The request could not be completed.');
  }
  return data;
}

export default function App() {
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState(applicationStatuses[0]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadedApplications, setHasLoadedApplications] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [companySearch, setCompanySearch] = useState('');
  const [roleSearch, setRoleSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [busyApplicationIds, setBusyApplicationIds] = useState(() => new Set());

  useEffect(() => {
    let active = true;

    async function loadApplications() {
      try {
        const response = await fetch('/api/applications');
        const data = await getResponseData(response);
        if (active) {
          setApplications(data);
          setHasLoadedApplications(true);
        }
      } catch (loadError) {
        if (active) setRequestError(loadError.message);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadApplications();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    const companyNameError = validateCompanyName(companyName);
    if (companyNameError) {
      setError(companyNameError);
      setSuccess('');
      return;
    }

    setIsSubmitting(true);
    setRequestError('');
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: companyName.trim(),
          role: role.trim(),
          status,
        }),
      });
      const application = await getResponseData(response);
      setApplications((currentApplications) => [application, ...currentApplications]);
      setCompanyName('');
      setRole('');
      setSuccess('Application added successfully.');
    } catch (submitError) {
      setRequestError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStatusChange(application, nextStatus) {
    if (application.status === nextStatus || busyApplicationIds.has(application.id)) return;

    setBusyApplicationIds((current) => new Set(current).add(application.id));
    setRequestError('');
    setSuccess('');
    try {
      const response = await fetch(`/api/applications/${application.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: application.companyName,
          role: application.role,
          status: nextStatus,
        }),
      });
      const updatedApplication = await getResponseData(response);
      setApplications((current) => current.map((item) => (
        item.id === updatedApplication.id ? updatedApplication : item
      )));
      setSuccess(`Status updated for ${application.companyName}.`);
    } catch (updateError) {
      setRequestError(updateError.message);
    } finally {
      setBusyApplicationIds((current) => {
        const next = new Set(current);
        next.delete(application.id);
        return next;
      });
    }
  }

  async function handleDelete(application) {
    if (!window.confirm(`Delete the application for ${application.companyName}?`)) return;

    setBusyApplicationIds((current) => new Set(current).add(application.id));
    setRequestError('');
    setSuccess('');
    try {
      const response = await fetch(`/api/applications/${application.id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        await getResponseData(response);
      }
      setApplications((current) => current.filter((item) => item.id !== application.id));
      setSuccess(`Application for ${application.companyName} deleted.`);
    } catch (deleteError) {
      setRequestError(deleteError.message);
    } finally {
      setBusyApplicationIds((current) => {
        const next = new Set(current);
        next.delete(application.id);
        return next;
      });
    }
  }

  const visibleApplications = filterApplications(applications, {
    status: statusFilter,
    companyName: companySearch,
    role: roleSearch,
  });
  const hasActiveFilters = Boolean(statusFilter || companySearch.trim() || roleSearch.trim());
  const summaryCards = [
    { label: 'Total Applications', count: applications.length, tone: 'total' },
    {
      label: 'Applied',
      count: applications.filter((application) => application.status === 'Applied').length,
      tone: 'applied',
    },
    {
      label: 'Interviews',
      count: applications.filter(
        (application) => ['Interview', 'Interviewing'].includes(application.status),
      ).length,
      tone: 'interview',
    },
    {
      label: 'Selected',
      count: applications.filter((application) => application.status === 'Selected').length,
      tone: 'selected',
    },
  ];

  function clearFilters() {
    setStatusFilter('');
    setCompanySearch('');
    setRoleSearch('');
  }

  return (
    <main className="page">
      <div className="application-content">
        <header className="dashboard-header">
          <div className="dashboard-heading">
            <p className="eyebrow">PLACEMENT TRACKER</p>
            <h1>Your application dashboard</h1>
            <p className="dashboard-subtitle">
              Keep your job search organized and every opportunity in view.
            </p>
          </div>
          <span className="dashboard-header-mark" aria-hidden="true">PT</span>
        </header>

        <section className="summary-grid" aria-label="Application summary">
          {summaryCards.map((card) => (
            <article className={`summary-card summary-card--${card.tone}`} key={card.label}>
              <span className="summary-label">{card.label}</span>
              <strong className="summary-count">
                {isLoading || !hasLoadedApplications ? '—' : card.count}
              </strong>
            </article>
          ))}
        </section>

        <form className="application-form" onSubmit={handleSubmit} noValidate>
          <div className="form-heading">
            <h2>Add an application</h2>
            <p>Save a new opportunity to your tracker.</p>
          </div>

          <label htmlFor="company">Company name</label>
          <input
            id="company"
            name="company"
            type="text"
            value={companyName}
            onChange={(event) => {
              setCompanyName(event.target.value);
              if (error) setError('');
              if (success) setSuccess('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'company-error' : undefined}
          />
          {error && (
            <p className="error" id="company-error" role="alert">
              {error}
            </p>
          )}

          <label htmlFor="role">Role</label>
          <input
            id="role"
            name="role"
            type="text"
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              if (success) setSuccess('');
            }}
          />

          <label htmlFor="status">Status</label>
          <select
            id="status"
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {applicationStatuses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Add application'}
          </button>
        </form>

        {requestError && (
          <p className="error" role="alert">
            {requestError}
          </p>
        )}

        {success && (
          <p className="success" role="status">
            {success}
          </p>
        )}

        {isLoading && <p className="loading" role="status">Loading applications...</p>}

        {!isLoading && applications.length === 0 && !requestError && (
          <p className="empty-state">No applications yet. Add one above to get started.</p>
        )}

        {!isLoading && applications.length > 0 && (
          <section className="applications" aria-labelledby="applications-title">
            <div className="section-heading">
              <div>
                <h2 id="applications-title">Applications</h2>
                <p>Review and update your opportunities.</p>
              </div>
              <span className="results-count">
                {visibleApplications.length} of {applications.length}
              </span>
            </div>
            <div className="application-filters" aria-label="Filter applications">
              <label>
                Search company
                <input
                  type="search"
                  value={companySearch}
                  onChange={(event) => setCompanySearch(event.target.value)}
                />
              </label>
              <label>
                Search role
                <input
                  type="search"
                  value={roleSearch}
                  onChange={(event) => setRoleSearch(event.target.value)}
                />
              </label>
              <label>
                Filter status
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="">All statuses</option>
                  {applicationStatuses.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="secondary-button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
              >
                Clear filters
              </button>
            </div>
            <ul className="application-list">
              {visibleApplications.map((application) => (
                <li className="application-item" key={application.id}>
                  <div className="application-identity">
                    <span className="company-avatar" aria-hidden="true">
                      {application.companyName.trim().charAt(0).toUpperCase()}
                    </span>
                    <div className="application-details">
                      <strong>{application.companyName}</strong>
                      <span>{application.role || 'Role not specified'}</span>
                    </div>
                  </div>
                  <div className="application-status">
                    <span
                      className={`status-badge status-badge--${application.status
                        .toLowerCase().replaceAll(' ', '-')}`}
                    >
                      <span className="status-dot" aria-hidden="true" />
                      {application.status}
                    </span>
                    <label className="status-select-label">
                      <span className="visually-hidden">Update status for {application.companyName}</span>
                      <select
                        value={application.status}
                        disabled={busyApplicationIds.has(application.id)}
                        onChange={(event) => handleStatusChange(application, event.target.value)}
                      >
                        {applicationStatuses.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDelete(application)}
                    disabled={busyApplicationIds.has(application.id)}
                  >
                    {busyApplicationIds.has(application.id) ? 'Please wait...' : 'Delete'}
                  </button>
                </li>
              ))}
            </ul>
            {visibleApplications.length === 0 && (
              <p className="empty-state">No applications match these filters.</p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
