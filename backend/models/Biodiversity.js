// models/Biodiversity.js
const mongoose = require('mongoose');

const biodiversitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Biodiversity name is required'],
    unique: true,
    trim: true,
  },
  location: { type: String, trim: true },
  district: { type: String, trim: true },
  state: { type: String, trim: true, required: true },
  country: { type: String, trim: true, required: true },
  coordinates: {
    type: [[Number]], // [ [lng, lat], [lng, lat], ... ] — closed polygon
    required: [true, 'At least 4 coordinates are required'],
    validate: {
      validator: function(coords) {
        return coords.length >= 4 &&
          coords[0][0] === coords[coords.length - 1][0] &&
          coords[0][1] === coords[coords.length - 1][1];
      },
      message: 'Coordinates must form a closed polygon with at least 4 points (first = last)'
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual populate regions
biodiversitySchema.virtual('regions', {
  ref: 'Region',
  localField: '_id',
  foreignField: 'biodiversity',
});

module.exports = mongoose.model('Biodiversity', biodiversitySchema);