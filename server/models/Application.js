const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
    },
    role: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      required: [true, 'Status is required.'],
      enum: [
        'Applied',
        'Assessment',
        'Interview',
        'Selected',
        'Rejected',
        'Interviewing',
        'Offer',
      ],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(document, result) {
        result.id = result._id.toString();
        delete result._id;
        delete result.__v;
        return result;
      },
    },
  },
);

module.exports = mongoose.models.Application
  || mongoose.model('Application', applicationSchema);
