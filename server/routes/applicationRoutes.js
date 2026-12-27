const express = require('express');
const {
  createApplication,
  deleteApplication,
  getAllApplications,
  getApplicationById,
  updateApplication,
} = require('../controllers/applicationController');

const router = express.Router();

router
  .route('/')
  .get(getAllApplications)
  .post(createApplication);
router
  .route('/:id')
  .get(getApplicationById)
  .put(updateApplication)
  .delete(deleteApplication);

module.exports = router;
