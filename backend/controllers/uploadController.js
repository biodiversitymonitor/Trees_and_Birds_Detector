// controllers/uploadController.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const UploadRecord = require('../models/UploadRecord');
const Biodiversity = require('../models/Biodiversity');
const Region = require('../models/Region');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://127.0.0.1:8000';

// ========================
// UPLOAD IMAGES (Existing)
// ========================
exports.uploadImages = [
  upload.array('images', 100),
  async (req, res) => {
    try {
      const { biodiversityId, regionId, type } = req.body;
      const files = req.files;

      if (!biodiversityId || !regionId || !type || !files || files.length === 0) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      if (!['bird', 'tree'].includes(type)) {
        return res.status(400).json({ message: 'Type must be "bird" or "tree"' });
      }

      const biodiversity = await Biodiversity.findById(biodiversityId);
      if (!biodiversity) {
        return res.status(404).json({ message: 'Biodiversity not found' });
      }

      const region = await Region.findById(regionId);
      if (!region) {
        return res.status(404).json({ message: 'Region not found' });
      }

      let totalCount = 0;
      const imageMetadata = [];
      const processedResults = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append('file', fs.createReadStream(file.path));

        const endpoint = type === 'bird' ? '/predict-birds' : '/predict-trees';

        try {
          const response = await axios.post(`${PYTHON_SERVICE_URL}${endpoint}`, formData, {
            headers: formData.getHeaders(),
            // timeout: 300000,
          });

          const countKey = type === 'bird' ? 'bird_count' : 'tree_count';
          const count = response.data[countKey] || 0;
          totalCount += count;

          processedResults.push({
            filename: file.originalname,
            count,
          });

          imageMetadata.push({
            filename: file.filename,
            path: `/uploads/${file.filename}`,
          });
        } catch (err) {
          console.error(`Error processing ${file.originalname}:`, err.message);
          processedResults.push({
            filename: file.originalname,
            count: 0,
            error: err.message,
          });
        }
      }

      const record = await UploadRecord.create({
        biodiversity: biodiversityId,
        region: regionId,
        uploadedBy: req.user._id,
        type,
        totalCount,
        imageCount: files.length,
        images: imageMetadata,
        date: new Date(),
      });

      const populatedRecord = await UploadRecord.findById(record._id)
        .populate('uploadedBy', 'name')
        .populate('region', 'name')
        .populate('biodiversity', 'name');

      res.json({
        message: `Upload complete! Total ${type}s detected: ${totalCount}`,
        totalCount,
        imageCount: files.length,
        record: populatedRecord,
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: error.message || 'Server error' });
    }
  },
];

// ========================
// DELETE UPLOAD RECORD (NEW)
// ========================
exports.deleteUploadRecord = async (req, res) => {
  try {
    const recordId = req.params.id;
    const userId = req.user._id; // From your auth middleware (protect)

    // Find the record
    const record = await UploadRecord.findById(recordId);

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    // Authorization: Only the uploader can delete their own record
    // Authorization: Allow admins to delete any record, regular users only their own
    if (
      record.uploadedBy.toString() !== userId.toString() &&   // Not the owner
      req.user.role !== 'admin'                               // Not an admin
    ) {
      return res.status(403).json({ 
        message: 'You are not authorized to delete this record' 
      });
    }

    // Delete associated image files from disk
    if (record.images && record.images.length > 0) {
      record.images.forEach((image) => {
        const filePath = path.join(__dirname, '..', image.path); // image.path is like "/uploads/filename.jpg"
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log(`Deleted file: ${filePath}`);
        }
      });
    }

    // Optional: Remove references from Biodiversity and Region (if you store record IDs there)
    // Uncomment if needed:
    /*
    if (record.biodiversity) {
      await Biodiversity.updateOne(
        { _id: record.biodiversity },
        { $pull: { uploadRecords: recordId } }
      );
    }
    if (record.region) {
      await Region.updateOne(
        { _id: record.region },
        { $pull: { uploadRecords: recordId } }
      );
    }
    */

    // Delete the record from database
    await UploadRecord.findByIdAndDelete(recordId);

    res.status(200).json({ message: 'Record and associated images deleted successfully' });
  } catch (error) {
    console.error('Error deleting upload record:', error);
    res.status(500).json({ message: 'Server error while deleting record' });
  }
};