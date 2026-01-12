const Region = require('../models/Region');
const Biodiversity = require('../models/Biodiversity');
const UploadRecord = require('../models/UploadRecord');
const turf = require('@turf/turf');

// Helper: Convert coordinates to closed Turf polygon
const toPolygon = (coords) => {
  // Ensure closed (Turf requires first === last)
  const closed = coords[0][0] === coords[coords.length - 1][0] && 
                 coords[0][1] === coords[coords.length - 1][1]
                 ? coords 
                 : [...coords, coords[0]];
  return turf.polygon([closed]);
};

// @desc Create new region
exports.createRegion = async (req, res) => {
  try {
    const { name, biodiversityId, coordinates } = req.body;

    if (!name?.trim()) return res.status(400).json({ message: 'Region name required' });
    if (!biodiversityId) return res.status(400).json({ message: 'Biodiversity ID required' });
    if (!Array.isArray(coordinates) || coordinates.length < 5) // 4 unique + closing
      return res.status(400).json({ message: 'At least 4 unique coordinates required (closed polygon)' });

    // Validate closed polygon
    const first = coordinates[0];
    const last = coordinates[coordinates.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      return res.status(400).json({ message: 'Polygon must be closed (first and last point must match)' });
    }

    const parent = await Biodiversity.findById(biodiversityId);
    if (!parent) return res.status(404).json({ message: 'Parent biodiversity not found' });

    const regionPoly = toPolygon(coordinates);
    const parentPoly = toPolygon(parent.coordinates);

    // Must be completely within parent
    if (!turf.booleanWithin(regionPoly, parentPoly)) {
      return res.status(400).json({ message: 'Region must be entirely within the biodiversity area boundary' });
    }

    // Prevent duplicate name in same biodiversity
    const nameExists = await Region.findOne({ 
      name: name.trim(), 
      biodiversity: biodiversityId 
    });
    if (nameExists) {
      return res.status(400).json({ message: 'A region with this name already exists in this area' });
    }

    // Check for interior overlap with other regions (except Region_0)
    const siblings = await Region.find({ biodiversity: biodiversityId });

    for (const sibling of siblings) {
      // Allow overlap with Region_0 (default full-area region)
      if (sibling.name === 'Region_0') continue;

      const siblingPoly = toPolygon(sibling.coordinates);

      // Use turf.intersect — returns geometry if interior overlap exists
      // Does NOT trigger on shared edges only
      const intersection = turf.intersect(regionPoly, siblingPoly);

      if (intersection) {
        return res.status(400).json({ 
          message: `Region overlaps with existing region "${sibling.name}"` 
        });
      }
    }

    // All checks passed — create region
    const region = await Region.create({
      name: name.trim(),
      biodiversity: biodiversityId,
      coordinates, // already closed
    });

    // Populate for clean response
    const populated = await Region.findById(region._id)
      .populate('biodiversity', 'name');

    res.status(201).json(populated);

  } catch (err) {
    console.error('Create region error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc Get all regions by biodiversity
exports.getRegionsByBiodiversity = async (req, res) => {
  try {
    const regions = await Region.find({ biodiversity: req.params.biodiversityId }).sort({ createdAt: -1 });
    res.json(regions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc Get single region
exports.getRegionById = async (req, res) => {
  try {
    const region = await Region.findById(req.params.id).populate('biodiversity', 'name');
    if (!region) return res.status(404).json({ message: 'Region not found' });
    res.json(region);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc Update region
exports.updateRegion = async (req, res) => {
  try {
    const { name, coordinates } = req.body;
    const region = await Region.findById(req.params.id);
    if (!region) return res.status(404).json({ message: 'Region not found' });

    const parent = await Biodiversity.findById(region.biodiversity);
    if (!parent) return res.status(404).json({ message: 'Parent biodiversity not found' });

    if (name && name.trim() !== region.name) {
      const exists = await Region.findOne({ name: name.trim(), biodiversity: region.biodiversity, _id: { $ne: region._id } });
      if (exists) return res.status(400).json({ message: 'Region name already exists' });
      region.name = name.trim();
    }

    if (coordinates) {
      const first = coordinates[0];
      const last = coordinates[coordinates.length - 1];
      if (first[0] !== last[0] || first[1] !== last[1])
        return res.status(400).json({ message: 'Polygon must be closed' });

      const regionPoly = toPolygon(coordinates);
      const parentPoly = toPolygon(parent.coordinates);

      if (!turf.booleanWithin(regionPoly, parentPoly))
        return res.status(400).json({ message: 'Region must be inside biodiversity' });

      const siblings = await Region.find({ biodiversity: region.biodiversity, _id: { $ne: region._id } });
      for (const s of siblings) {
        const sibPoly = toPolygon(s.coordinates);
        if (turf.booleanOverlap(regionPoly, sibPoly) || turf.booleanWithin(regionPoly, sibPoly))
          return res.status(400).json({ message: `Region overlaps with existing region "${s.name}"` });
      }

      region.coordinates = coordinates;
    }

    await region.save();
    res.json(region);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc Delete region
exports.deleteRegion = async (req, res) => {
  try {
    const region = await Region.findById(req.params.id);
    if (!region) return res.status(404).json({ message: 'Region not found' });

    await region.deleteOne();
    res.json({ message: 'Region deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get all upload records for a specific region
// @route   GET /api/region/upload-records/:regionId
// @access  Private
exports.getUploadRecordsByRegion = async (req, res) => {
  try {
    // console.log("hellooo")
    const records = await UploadRecord.find({ region: req.params.regionId })
      .populate('uploadedBy', 'name')
      .populate('region', 'name')
      .sort({ date: -1 });  
    res.json(records);
  } catch (error) {
    console.error('Get records by region error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};