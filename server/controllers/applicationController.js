const { isValidId, validateApplication } = require('../utils/validation');

let applications = [];
let nextId = 1;

function getAllApplications(req, res) {
  res.status(200).json(applications);
}

function getApplicationById(req, res, next) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Application ID must be a positive integer.' });
  }

  const application = applications.find((item) => item.id === req.params.id);
  if (!application) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  return res.status(200).json(application);
}

function createApplication(req, res) {
  const result = validateApplication(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  const application = { id: String(nextId++), ...result.value };
  applications.push(application);
  return res.status(201).json(application);
}

function updateApplication(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Application ID must be a positive integer.' });
  }

  const index = applications.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const result = validateApplication(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  applications[index] = { id: req.params.id, ...result.value };
  return res.status(200).json(applications[index]);
}

function deleteApplication(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Application ID must be a positive integer.' });
  }

  const index = applications.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  applications.splice(index, 1);
  return res.status(204).end();
}

module.exports = {
  createApplication,
  deleteApplication,
  getAllApplications,
  getApplicationById,
  updateApplication,
};
