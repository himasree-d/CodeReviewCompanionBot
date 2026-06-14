const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['bug', 'style', 'security', 'suggestion'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    severity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    language: { type: String, required: true },
    code: { type: String, required: true },
    issues: { type: [issueSchema], default: [] },
    summary: { type: String, default: '' },
    recurringFlags: { type: [String], default: [] }, // issue titles that repeat from past submissions
  },
  { timestamps: true }
);

module.exports = mongoose.model('Submission', submissionSchema);
