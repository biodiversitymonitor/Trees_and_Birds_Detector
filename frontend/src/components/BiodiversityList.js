// src/components/BiodiversityList.js
import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Container,
  Grid,
  Typography,
  TextField,
  InputAdornment,
  CircularProgress,
  Fab,
  Zoom,
  Paper,
  Modal,
  Fade,
  Backdrop,
  Stack,
  Chip,
  IconButton,
  alpha,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import Swal from 'sweetalert2';
import api from '../services/api';

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95%', sm: '90%', md: 700 },
  maxWidth: 800,
  maxHeight: '90vh',
  bgcolor: 'background.paper',
  borderRadius: 4,
  boxShadow: '0 25px 50px rgba(0,0,0,0.2)',
  p: { xs: 3, md: 5 },
  overflowY: 'auto',
  zIndex: 1300,
};

const initialCoords = [
  { lng: '', lat: '' },
  { lng: '', lat: '' },
  { lng: '', lat: '' },
  { lng: '', lat: '' },
];

const BiodiversityList = () => {
  const [biodiversities, setBiodiversities] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [creating, setCreating] = useState(false);

  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  const [newState, setNewState] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [coordinates, setCoordinates] = useState(initialCoords);

  const navigate = useNavigate();

  const resetForm = () => {
    setNewName('');
    setNewLocation('');
    setNewDistrict('');
    setNewState('');
    setNewCountry('');
    setCoordinates(initialCoords);
  };

  const handleOpenModal = () => {
    resetForm();
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    if (creating) return;
    resetForm();
    setOpenModal(false);
  };

  useEffect(() => {
    fetchBiodiversities();
  }, []);

  const fetchBiodiversities = async () => {
    try {
      const res = await api.get('/biodiversities');
      setBiodiversities(res.data);
      setLoading(false);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed to load areas',
        text: 'Please try refreshing the page',
        toast: true,
        position: 'top-end',
        timer: 5000,
      });
      setLoading(false);
    }
  };

  const filteredBiodiversities = useMemo(() => {
    if (!searchTerm.trim()) return biodiversities;
    return biodiversities.filter(
      (bio) =>
        bio.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (bio.location && bio.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (bio.district && bio.district.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (bio.state && bio.state.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (bio.country && bio.country.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [searchTerm, biodiversities]);

  const handleAddCoordinate = () => {
    setCoordinates((prev) => [...prev, { lng: '', lat: '' }]);
  };

  const handleRemoveCoordinate = (index) => {
    setCoordinates((prev) => {
      if (prev.length <= 4) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleCoordinateChange = (index, field, value) => {
    setCoordinates((prev) => {
      const newCoords = [...prev];
      newCoords[index] = {
        ...newCoords[index],
        [field]: value,
      };
      return newCoords;
    });
  };

  const handleCreate = async () => {
  const trimmedName = newName.trim();
  const trimmedState = newState.trim();
  const trimmedCountry = newCountry.trim();

  if (!trimmedName) {
    Swal.fire({ icon: 'warning', title: 'Area name is required' });
    return;
  }
  if (!trimmedState || !trimmedCountry) {
    Swal.fire({ icon: 'warning', title: 'State and Country are required' });
    return;
  }

  const filledCoords = coordinates.filter(
    (c) => c.lng.trim() !== '' && c.lat.trim() !== ''
  );

  if (filledCoords.length < 4) {
    Swal.fire({
      icon: 'error',
      title: 'Minimum 4 coordinates required',
      text: 'Please fill at least 4 complete coordinate pairs',
    });
    return;
  }

  const hasHalfFilled = coordinates.some(
    (c) =>
      (c.lng.trim() === '' && c.lat.trim() !== '') ||
      (c.lng.trim() !== '' && c.lat.trim() === '')
  );

  if (hasHalfFilled) {
    Swal.fire({
      icon: 'error',
      title: 'Incomplete coordinate',
      text: 'Each point must have both longitude and latitude filled',
    });
    return;
  }

  const allValid = filledCoords.every((coord) => {
    const lng = parseFloat(coord.lng);
    const lat = parseFloat(coord.lat);
    return (
      !isNaN(lng) &&
      !isNaN(lat) &&
      lng >= -180 &&
      lng <= 180 &&
      lat >= -90 &&
      lat <= 90
    );
  });

  if (!allValid) {
    Swal.fire({
      icon: 'error',
      title: 'Invalid Coordinates',
      text: 'Longitude must be between -180 and +180\nLatitude must be between -90 and +90',
    });
    return;
  }

  // Close the polygon
  const first = filledCoords[0];
  const closedCoords = [...filledCoords];
  if (first.lng !== closedCoords[closedCoords.length - 1].lng || 
      first.lat !== closedCoords[closedCoords.length - 1].lat) {
    closedCoords.push(first);
  }

  const coordinatesPayload = closedCoords.map((c) => [
    parseFloat(c.lng),
    parseFloat(c.lat),
  ]);

  setCreating(true);

  try {
    // Step 1: Create the Biodiversity Area
    const bioResponse = await api.post('/biodiversities', {
      name: trimmedName,
      location: newLocation.trim(),
      district: newDistrict.trim(),
      state: trimmedState,
      country: trimmedCountry,
      coordinates: coordinatesPayload,
    });

    const newBiodiversityId = bioResponse.data._id;

    // Step 2: Automatically create mandatory default region "Region_0"
    let regionIndex = 0;
    let regionCreated = false;

    while (!regionCreated) {
      const defaultRegionName = `Region_${regionIndex}`;

      try {
        await api.post('/regions', {
          name: defaultRegionName,
          biodiversityId: newBiodiversityId,
          coordinates: coordinatesPayload, // Same as parent biodiversity
        });

        console.log(`Mandatory region "${defaultRegionName}" created successfully`);
        regionCreated = true;
      } catch (regionErr) {
        // If name already exists (very rare, but safe), try next index
        if (regionErr.response?.data?.message?.includes('already exists')) {
          regionIndex++;
        } else {
          // Other error — just log, don't block biodiversity creation
          console.error('Failed to create default region:', regionErr);
          regionCreated = true; // exit loop to not block main flow
        }
      }
    }

    Swal.fire({
      icon: 'success',
      title: 'Biodiversity area created!',
      text: `"${trimmedName}" and its default region have been added successfully`,
      timer: 4000,
    });

    resetForm();
    setOpenModal(false);
    fetchBiodiversities();
  } catch (err) {
    Swal.fire({
      icon: 'error',
      title: 'Creation failed',
      text: err.response?.data?.message || 'Please try again',
    });
  } finally {
    setCreating(false);
  }
};

  const hasAreas = filteredBiodiversities.length > 0;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      {/* Search + FAB */}
      <Box sx={{ position: 'relative', mb: 5 }}>
        <TextField
          fullWidth
          placeholder="Search by name, location, district, state, or country..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
          sx={{
            maxWidth: 700,
            mx: 'auto',
            display: 'block',
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              backgroundColor: 'background.default',
            },
          }}
        />

        <Zoom in>
          <Fab
            color="success"
            aria-label="create new area"
            onClick={handleOpenModal}
            sx={{
              position: { xs: 'fixed', md: 'absolute' },
              bottom: { xs: 16, md: 'auto' },
              right: { xs: 16, md: 0 },
              top: { xs: 'auto', md: 0 },
              transform: { md: 'translateY(-50%)' },
              zIndex: 10,
            }}
          >
            <AddIcon />
          </Fab>
        </Zoom>
      </Box>

      {/* Loading / Empty / List */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 10 }}>
          <CircularProgress size={60} thickness={5} />
        </Box>
      ) : !hasAreas ? (
        <Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: 3, bgcolor: 'grey.50' }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            {searchTerm ? `No areas found for "${searchTerm}"` : 'No biodiversity areas yet'}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Start by creating your first protected area
          </Typography>
          <Button
            variant="contained"
            color="success"
            size="large"
            startIcon={<AddIcon />}
            onClick={handleOpenModal}
          >
            Create First Area
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={{ xs: 3, sm: 4, md: 5 }} justifyContent="center">
          {filteredBiodiversities.map((bio) => (
            <Grid
              item
              xs={12}
              sm={6}
              md={4}
              lg={3}
              key={bio._id}
            >
              <Card
                elevation={3}
                sx={{
                  height: 280, // strict fixed height
                  width: 280,
                  borderRadius: 3,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.35s',
                  '&:hover': {
                    transform: 'translateY(-12px)',
                    boxShadow: `0 20px 40px ${alpha('#2E7D32', 0.18)}`,
                  },
                }}
              >
                <CardActionArea sx={{ height: '100%' }} onClick={() => navigate(`/biodiversity/${bio._id}`)}>
                  <CardContent
                    sx={{
                      p: 3,
                      height: '100%', // lock content to card height
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Name – clamp to 2 lines */}
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      color="success.dark"
                      gutterBottom
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {bio.name}
                    </Typography>
                    {/* Middle section grows but cannot push height */}
                    <Box sx={{ flexGrow: 1, mb: 2, overflow: 'hidden' }}>
                      {(bio.location || bio.district || bio.state || bio.country) && (
                        <Stack spacing={1} sx={{ color: 'text.secondary' }}>
                          {bio.location && (
                            <Stack direction="row" alignItems="center" gap={0.5}>
                              <LocationOnIcon fontSize="small" />
                              <Typography
                                variant="body2"
                                noWrap
                                sx={{ textOverflow: 'ellipsis', overflow: 'hidden' }}
                              >
                                {bio.location}
                              </Typography>
                            </Stack>
                          )}
                          {(bio.district || bio.state || bio.country) && (
                            <Typography
                              variant="body2"
                              noWrap
                              sx={{ textOverflow: 'ellipsis', overflow: 'hidden' }}
                            >
                              {bio.district && `${bio.district}, `}
                              {bio.state && `${bio.state}, `}
                              {bio.country}
                            </Typography>
                          )}
                        </Stack>
                      )}
                    </Box>
                    {/* Footer fixed at bottom */}
                    <Box sx={{ mt: 'auto' }}>
                      <Chip
                        icon={<CalendarTodayIcon fontSize="small" />}
                        label={new Date(bio.createdAt).toLocaleDateString()}
                        size="small"
                        color="default"
                      />
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Biodiversity Modal */}
      <Modal open={openModal} onClose={handleCloseModal} closeAfterTransition>
        <Fade in={openModal}>
          <Box sx={modalStyle}>
            <IconButton
              onClick={handleCloseModal}
              disabled={creating}
              sx={{ position: 'absolute', right: 16, top: 16, color: 'text.secondary' }}
            >
              <CloseIcon />
            </IconButton>

            <Typography variant="h4" fontWeight={800} gutterBottom color="success.dark">
              Create New Biodiversity Area
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  label="Area Name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  fullWidth
                  required
                  autoFocus
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Location (Optional)"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="District (Optional)"
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="State"
                  value={newState}
                  onChange={(e) => setNewState(e.target.value)}
                  fullWidth
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Country"
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  fullWidth
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Define Area Boundary (Minimum 4 points)
                </Typography>

                {coordinates.map((coord, index) => (
                  <Grid container spacing={2} key={index} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item xs={5}>
                      <TextField
                        label={`Longitude ${index + 1}`}
                        value={coord.lng}
                        onChange={(e) => handleCoordinateChange(index, 'lng', e.target.value)}
                        fullWidth
                        type="number"
                        inputProps={{ step: 'any' }}
                        required={index < 4}
                      />
                    </Grid>
                    <Grid item xs={5}>
                      <TextField
                        label={`Latitude ${index + 1}`}
                        value={coord.lat}
                        onChange={(e) => handleCoordinateChange(index, 'lat', e.target.value)}
                        fullWidth
                        type="number"
                        inputProps={{ step: 'any' }}
                        required={index < 4}
                      />
                    </Grid>
                    <Grid item xs={2}>
                      {index >= 4 && (
                        <IconButton onClick={() => handleRemoveCoordinate(index)} color="error">
                          <RemoveCircleOutlineIcon />
                        </IconButton>
                      )}
                    </Grid>
                  </Grid>
                ))}

                <Button
                  variant="outlined"
                  startIcon={<AddCircleOutlineIcon />}
                  onClick={handleAddCoordinate}
                  sx={{ mt: 1 }}
                >
                  Add Coordinate
                </Button>

                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Valid ranges: Longitude -180 to +180 | Latitude -90 to +90
                </Typography>
              </Grid>
            </Grid>

            <Stack direction="row" justifyContent="flex-end" gap={2} sx={{ mt: 5 }}>
              <Button onClick={handleCloseModal} disabled={creating} size="large">
                Cancel
              </Button>
              <Button
                variant="contained"
                color="success"
                size="large"
                onClick={handleCreate}
                disabled={creating}
                sx={{ minWidth: 140 }}
              >
                {creating ? <CircularProgress size={24} /> : 'Create Area'}
              </Button>
            </Stack>
          </Box>
        </Fade>
      </Modal>
    </Container>
  );
};

export default BiodiversityList;