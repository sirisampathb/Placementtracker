const Application = require('../models/Application');
const { isValidId, validateApplication } = require('../utils/validation');

async function getAllApplications(req, res) {
  const applications = await Application.find().sort({ createdAt: -1 });
  res.status(200).json(applications);
}

async function getApplicationById(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Application ID must be a valid MongoDB ID.' });
  }

  const application = await Application.findById(req.params.id);
  if (!application) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  return res.status(200).json(application);
}

async function createApplication(req, res) {
  const result = validateApplication(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  const application = await Application.create(result.value);
  return res.status(201).json(application);
}

async function updateApplication(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Application ID must be a valid MongoDB ID.' });
  }

  const result = validateApplication(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  const application = await Application.findByIdAndUpdate(
    req.params.id,
    result.value,
    { new: true, runValidators: true },
  );
  if (!application) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  return res.status(200).json(application);
}

async function deleteApplication(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Application ID must be a valid MongoDB ID.' });
  }

  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  return res.status(204).end();
}

module.exports = {
  createApplication,
  deleteApplication,
  getAllApplications,
  getApplicationById,
  updateApplication,
};
