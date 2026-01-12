const Biodiversity = require('../models/Biodiversity');
const UploadRecord = require('../models/UploadRecord');
const Region = require('../models/Region');
const turf = require('@turf/turf');

// Helper: Validate closed polygon (first point === last point) with minimum points
const validateClosedPolygon = (coords, minPoints = 4) => {
  if (!Array.isArray(coords) || coords.length < minPoints) return false;
  const first = coords[0];
  const last = coords[coords.length - 1];
  return first[0] === last[0] && first[1] === last[1];
};

// @desc Search biodiversities by name (partial match)
exports.searchBiodiversity = async (req, res) => {
  try {
    const query = req.query.q?.trim();
    if (!query) return res.status(400).json({ message: 'Search query is required' });

    const biodiversities = await Biodiversity.find({
      name: { $regex: query, $options: 'i' },
    }).select('name location district state country coordinates');

    res.json(biodiversities);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc Create new biodiversity
exports.createBiodiversity = async (req, res) => {
  try {
    const { name, location, district, state, country, coordinates } = req.body;

    if (!name?.trim()) return res.status(400).json({ message: 'Biodiversity name is required' });
    if (!state?.trim() || !country?.trim()) return res.status(400).json({ message: 'State and Country are required' });
    if (!Array.isArray(coordinates) || coordinates.length < 5)
      return res.status(400).json({ message: 'At least 4 unique coordinates required (polygon must be closed)' });
    if (!validateClosedPolygon(coordinates, 5))
      return res.status(400).json({ message: 'Coordinates must form a closed polygon' });

    const exists = await Biodiversity.findOne({ name: name.trim() });
    if (exists) return res.status(400).json({ message: 'Biodiversity with this name already exists' });

    const parsedCoords = coordinates.map((coord, idx) => {
      const lng = parseFloat(coord[0]);
      const lat = parseFloat(coord[1]);
      if (isNaN(lng) || isNaN(lat)) throw new Error(`Invalid coordinate at point ${idx + 1}`);
      if (lng < -180 || lng > 180 || lat < -90 || lat > 90)
        throw new Error(`Coordinate out of bounds at point ${idx + 1}`);
      return [lng, lat];
    });

    const biodiversity = await Biodiversity.create({
      name: name.trim(),
      location: location?.trim() || '',
      district: district?.trim() || '',
      state: state.trim(),
      country: country.trim(),
      coordinates: parsedCoords,
      createdBy: req.user._id,
    });

    res.status(201).json(biodiversity);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || 'Failed to create biodiversity' });
  }
};

// @desc Get all biodiversities
exports.getAllBiodiversities = async (req, res) => {
  try {
    const biodiversities = await Biodiversity.find({})
      .sort({ createdAt: -1 })
      .select('name location district state country createdAt coordinates');

    res.json(biodiversities);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc Get single biodiversity by ID
exports.getBiodiversityById = async (req, res) => {
  try {
    const biodiversity = await Biodiversity.findById(req.params.id).populate('regions');
    if (!biodiversity) return res.status(404).json({ message: 'Biodiversity not found' });

    const uploadRecords = await UploadRecord.find({ biodiversity: req.params.id })
      .populate('uploadedBy', 'name')
      .populate('region','name')
      .sort({ date: -1 });

    res.json({
      ...biodiversity.toObject(),
      uploadRecords,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc Update biodiversity
exports.updateBiodiversity = async (req, res) => {
  try {
    const { name, location, district, state, country, coordinates } = req.body;

    const biodiversity = await Biodiversity.findById(req.params.id);
    if (!biodiversity) return res.status(404).json({ message: 'Biodiversity not found' });

    if (name && name.trim() !== biodiversity.name) {
      const exists = await Biodiversity.findOne({ name: name.trim(), _id: { $ne: req.params.id } });
      if (exists) return res.status(400).json({ message: 'Another biodiversity with this name exists' });
      biodiversity.name = name.trim();
    }

    if (location !== undefined) biodiversity.location = location.trim() || '';
    if (district !== undefined) biodiversity.district = district.trim() || '';
    if (state !== undefined) biodiversity.state = state.trim();
    if (country !== undefined) biodiversity.country = country.trim();

    if (coordinates) {
      if (!Array.isArray(coordinates) || coordinates.length < 5) 
        return res.status(400).json({ message: 'At least 4 unique coordinates required (polygon must be closed)' });
      if (!validateClosedPolygon(coordinates, 5)) 
        return res.status(400).json({ message: 'Coordinates must form a closed polygon' });

      const parsedCoords = coordinates.map((coord, idx) => {
        const lng = parseFloat(coord[0]);
        const lat = parseFloat(coord[1]);
        if (isNaN(lng) || isNaN(lat)) throw new Error(`Invalid coordinate at point ${idx + 1}`);
        return [lng, lat];
      });

      biodiversity.coordinates = parsedCoords;
    }

    await biodiversity.save();
    const updated = await Biodiversity.findById(req.params.id).select('name location district state country createdAt coordinates');
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || 'Failed to update biodiversity' });
  }
};

// @desc Delete biodiversity
exports.deleteBiodiversity = async (req, res) => {
  try {
    const biodiversity = await Biodiversity.findById(req.params.id);
    if (!biodiversity) return res.status(404).json({ message: 'Biodiversity not found' });

    await UploadRecord.deleteMany({ biodiversity: req.params.id });
    await Region.deleteMany({ biodiversity: req.params.id });
    await biodiversity.deleteOne();

    res.json({ message: 'Biodiversity and related data deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
