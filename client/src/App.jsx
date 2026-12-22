import React, { useState } from 'react';

const statuses = ['Applied', 'Interviewing', 'Offer', 'Rejected'];

export default function App() {
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState(statuses[0]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [applications, setApplications] = useState([]);

  function handleSubmit(event) {
    event.preventDefault();

    if (!companyName.trim()) {
      setError('Company name is required.');
      setSuccess('');
      return;
    }

    setApplications((currentApplications) => [
      ...currentApplications,
      {
        companyName: companyName.trim(),
        role: role.trim(),
        status,
      },
    ]);
    setCompanyName('');
    setRole('');
    setError('');
    setSuccess('Application added successfully.');
  }

  return (
    <main className="page">
      <div className="application-content">
        <form className="application-form" onSubmit={handleSubmit} noValidate>
          <h1>Add an application</h1>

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
            {statuses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <button type="submit">Add application</button>
        </form>

        {success && (
          <p className="success" role="status">
            {success}
          </p>
        )}

        {applications.length > 0 && (
          <section className="applications" aria-labelledby="applications-title">
            <h2 id="applications-title">Applications</h2>
            <ul className="application-list">
              {applications.map((application, index) => (
                <li className="application-item" key={index}>
                  <strong>{application.companyName}</strong>
                  <span>{application.role || 'Role not specified'}</span>
                  <span>{application.status}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
