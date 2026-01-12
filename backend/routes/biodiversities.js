const express = require('express');
const router = express.Router();
const {
  searchBiodiversity,
  createBiodiversity,
  getAllBiodiversities,
  getBiodiversityById,
  updateBiodiversity,
  deleteBiodiversity,
} = require('../controllers/biodiversityController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/role');

// All biodiversity routes require authentication
router.use(protect);

// Search biodiversities
router.get('/search', searchBiodiversity);

// CRUD routes
router.route('/')
  .get(getAllBiodiversities)
  .post(createBiodiversity);

router.route('/:id')
  .get(getBiodiversityById)
  .put(admin, updateBiodiversity)      // Admin only
  .delete(admin, deleteBiodiversity); // Admin only

module.exports = router;
