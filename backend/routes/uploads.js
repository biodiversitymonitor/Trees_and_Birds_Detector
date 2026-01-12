// routes/uploads.js
const express = require('express');
const router = express.Router();
const { uploadImages } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');
const {deleteUploadRecord} = require('../controllers/uploadController')

// POST /api/uploads - Upload images with real-time progress
router.post('/', protect, uploadImages);
router.delete('/:id', protect, deleteUploadRecord);

module.exports = router;