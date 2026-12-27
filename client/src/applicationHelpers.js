export const applicationStatuses = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
  'Interviewing',
  'Offer',
];

export function validateCompanyName(companyName) {
  return companyName.trim() ? '' : 'Company name is required.';
}

export function filterApplications(
  applications,
  { status = '', companyName = '', role = '' } = {},
) {
  const companyQuery = companyName.trim().toLocaleLowerCase();
  const roleQuery = role.trim().toLocaleLowerCase();

  return applications.filter((application) => (
    (!status || application.status === status)
    && (!companyQuery || application.companyName.toLocaleLowerCase().includes(companyQuery))
    && (!roleQuery || application.role.toLocaleLowerCase().includes(roleQuery))
  ));
}
