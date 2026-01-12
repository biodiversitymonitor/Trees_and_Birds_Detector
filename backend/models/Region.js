// models/Region.js
const mongoose = require('mongoose');

const regionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Region name is required'],
    trim: true,
  },
  biodiversity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Biodiversity',
    required: true,
  },
  coordinates: {
    type: [[Number]], // [[lng, lat], ...] — closed polygon
    required: [true, 'Coordinates are required'],
    validate: {
      validator: function (coords) {
        return coords.length >= 5 && // 4 unique + closing point
               coords[0][0] === coords[coords.length - 1][0] &&
               coords[0][1] === coords[coords.length - 1][1];
      },
      message: 'Must be a closed polygon with at least 4 unique points',
    },
  },
}, { timestamps: true });

// Unique name within the same biodiversity
regionSchema.index({ biodiversity: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Region', regionSchema);