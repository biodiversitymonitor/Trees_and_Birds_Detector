const express = require('express');
const router = express.Router();
const {
  createRegion,
  getRegionsByBiodiversity,
  getRegionById,
  updateRegion,
  deleteRegion,
  getUploadRecordsByRegion,
} = require('../controllers/regionController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/role');

// All region routes require authentication
router.use(protect);

// Create new region
router.route('/')
  .post(createRegion);

// Get all regions for a specific biodiversity
router.route('/biodiversity/:biodiversityId')
  .get(getRegionsByBiodiversity);

// Get, Update, Delete single region
router.route('/:id')
  .get(getRegionById)
  .put(admin, updateRegion)     // Admin only
  .delete(admin, deleteRegion); // Admin only

router.route('/upload-records/:regionId')
  .get(getUploadRecordsByRegion)

module.exports = router;
