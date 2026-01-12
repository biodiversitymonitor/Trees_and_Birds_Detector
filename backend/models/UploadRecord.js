// models/UploadRecord.js
const mongoose = require('mongoose');

const uploadRecordSchema = new mongoose.Schema({
  region: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Region', 
    required: true 
  },
  biodiversity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Biodiversity',
    required: true,
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['bird', 'tree'],
    required: true,
  },
  totalCount: {
    type: Number,
    required: true,
    min: 0,
  },
  imageCount: {
    type: Number,
    required: true,
    min: 1,
  },
  date: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Index for efficient querying by biodiversity and date/type
uploadRecordSchema.index({ biodiversity: 1, date: -1 });
uploadRecordSchema.index({ type: 1, date: -1 });

module.exports = mongoose.model('UploadRecord', uploadRecordSchema);
