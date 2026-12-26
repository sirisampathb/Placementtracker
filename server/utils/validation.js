const allowedStatuses = ['Applied', 'Interviewing', 'Offer', 'Rejected'];

function validateApplication(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { error: 'Request body must be a JSON object.' };
  }

  const allowedFields = ['companyName', 'role', 'status'];
  const unknownFields = Object.keys(input).filter(
    (field) => !allowedFields.includes(field),
  );
  if (unknownFields.length > 0) {
    return { error: `Unknown field(s): ${unknownFields.join(', ')}.` };
  }

  if (typeof input.companyName !== 'string' || !input.companyName.trim()) {
    return { error: 'Company name is required.' };
  }

  if (input.role !== undefined && typeof input.role !== 'string') {
    return { error: 'Role must be a string.' };
  }

  if (!allowedStatuses.includes(input.status)) {
    return { error: `Status must be one of: ${allowedStatuses.join(', ')}.` };
  }

  return {
    value: {
      companyName: input.companyName.trim(),
      role: input.role === undefined ? '' : input.role.trim(),
      status: input.status,
    },
  };
}

function isValidId(id) {
  return /^[1-9]\d*$/.test(id);
}

module.exports = { isValidId, validateApplication };
