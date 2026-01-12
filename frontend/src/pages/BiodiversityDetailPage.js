// src/pages/BiodiversityDetailPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Paper,
  CircularProgress,
  Container,
  Stack,
  Button,
  TextField,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Alert,
  Card,
  CardContent,
  CardActionArea,
  Chip,
} from '@mui/material';
import {
  LocationOn as LocationOnIcon,
  AddCircleOutline as AddIcon,
  RemoveCircleOutline as RemoveIcon,
  Map as MapIcon,
} from '@mui/icons-material';
import Swal from 'sweetalert2';
import api from '../services/api';
import UploadForm from '../components/UploadForm';
import RecordsAndGraphs from '../components/RecordsAndGraphs';
import Header from '../components/Header';

const BiodiversityDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [biodiversity, setBiodiversity] = useState(null);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Add Region Modal
  const [addRegionOpen, setAddRegionOpen] = useState(false);
  const [regionName, setRegionName] = useState('');
  const [coordinates, setCoordinates] = useState([
    { lng: '', lat: '' },
    { lng: '', lat: '' },
    { lng: '', lat: '' },
    { lng: '', lat: '' },
  ]);
  const [regionError, setRegionError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!id) {
        setError(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(false);
      try {
        const [bioRes, regionsRes] = await Promise.all([
          api.get(`/biodiversities/${id}`),
          api.get(`/regions/biodiversity/${id}`),
        ]);
        setBiodiversity(bioRes.data);
        setRegions(regionsRes.data);
      } catch (err) {
        console.error('Failed to load data:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleUploadSuccess = () => {
    setRefreshKey(prev => prev + 1);
    // Refetch biodiversity to update record count
    api.get(`/biodiversities/${id}`).then(res => setBiodiversity(res.data));
  };

  const handleAddCoordinate = () => {
    setCoordinates([...coordinates, { lng: '', lat: '' }]);
  };

  const handleRemoveCoordinate = (index) => {
    if (coordinates.length > 4) {
      setCoordinates(coordinates.filter((_, i) => i !== index));
    }
  };

  const handleCoordinateChange = (index, field, value) => {
    const newCoords = [...coordinates];
    newCoords[index][field] = value;
    setCoordinates(newCoords);
  };

  const handleAddRegion = async () => {
    setRegionError('');

    if (!regionName.trim()) {
      setRegionError('Region name is required');
      return;
    }

    const filledCoords = coordinates.filter(c => c.lng.trim() && c.lat.trim());
    if (filledCoords.length < 4) {
      setRegionError('At least 4 valid coordinates are required');
      return;
    }

    const allValid = filledCoords.every(c => {
      const lng = parseFloat(c.lng);
      const lat = parseFloat(c.lat);
      return !isNaN(lng) && !isNaN(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
    });

    if (!allValid) {
      setRegionError('Invalid coordinates: Longitude -180 to +180, Latitude -90 to +90');
      return;
    }

    let closedCoords = filledCoords.map(c => [parseFloat(c.lng), parseFloat(c.lat)]);
    const first = closedCoords[0];
    const last = closedCoords[closedCoords.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      closedCoords.push(first);
    }

    try {
      const res = await api.post('/regions', {
        name: regionName.trim(),
        biodiversityId: id,
        coordinates: closedCoords,
      });

      Swal.fire({
        icon: 'success',
        title: 'Region created successfully!',
        timer: 3000,
      });

      setRegions([...regions, res.data]);
      setRegionName('');
      setCoordinates([
        { lng: '', lat: '' },
        { lng: '', lat: '' },
        { lng: '', lat: '' },
        { lng: '', lat: '' },
      ]);
      setAddRegionOpen(false);
    } catch (err) {
      setRegionError(err.response?.data?.message || 'Failed to create region');
    }
  };

  if (loading) {
    return (
      <Box>
        <Header />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <CircularProgress size={80} color="success" />
        </Box>
      </Box>
    );
  }

  if (error || !biodiversity) {
    return (
      <Box>
        <Header />
        <Container maxWidth="lg" sx={{ py: 10, textAlign: 'center' }}>
          <Typography variant="h4" color="error" gutterBottom>
            Biodiversity Area Not Found
          </Typography>
          <Button variant="contained" color="success" onClick={() => navigate('/')}>
            Go to Home
          </Button>
        </Container>
      </Box>
    );
  }

  const totalRecords = biodiversity.uploadRecords?.length || 0;

  return (
    <Box>
      <Header />

      <Box sx={{ bgcolor: 'grey.50', minHeight: '100vh' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
          {/* Hero Header */}
          <Paper elevation={6} sx={{ borderRadius: 4, p: { xs: 4, md: 6 }, mb: 6 }}>
            <Typography
              variant="h2"
              fontWeight={800}
              gutterBottom
              sx={{
                fontSize: { xs: '2.8rem', md: '4rem' },
                background: 'linear-gradient(90deg, #1b5e20, #4caf50)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {biodiversity.name}
            </Typography>

            {(biodiversity.location || biodiversity.district || biodiversity.state || biodiversity.country) && (
              <Stack direction="row" alignItems="center" gap={1.5} sx={{ mt: 2 }}>
                <LocationOnIcon sx={{ fontSize: 32, color: 'success.main' }} />
                <Typography variant="h5" color="text.primary">
                  {[biodiversity.location, biodiversity.district, biodiversity.state, biodiversity.country]
                    .filter(Boolean)
                    .join(', ')}
                </Typography>
              </Stack>
            )}

            <Stack direction="row" spacing={3} sx={{ mt: 4 }}>
              <Chip label={`${totalRecords} Total Records`} color="success" size="large" />
              <Chip label={`${regions.length} Regions Defined`} color="primary" size="large" />
            </Stack>
          </Paper>

          {/* Add Region Button */}
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={() => {
                setRegionError('');
                setAddRegionOpen(true);
              }}
              sx={{ py: 1.8, px: 5, fontSize: '1.2rem' }}
            >
              Add New Region
            </Button>
          </Box>

          {/* Regions List */}
          {regions.length > 0 && (
            <>
              <Typography variant="h4" fontWeight={700} color="success.dark" sx={{ mb: 4 }}>
                Regions in this Area
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 6, maxWidth: 'auto', mx: 'auto', lineHeight: 1.7 }}>
                <strong>Region_0</strong> is the default region automatically created with the same boundary as this biodiversity area. 
                If the area is too small or not suitable for splitting into multiple regions, you can upload all monitoring images and records directly to <strong>Region_0</strong>. 
                This ensures data can always be contributed even for compact or indivisible sites.
              </Typography>
              <Grid container spacing={4} sx={{ mb: 8 }}>
                {regions.map((region) => {
                  const pointCount = region.coordinates
                    ? region.coordinates.length - 1 // subtract closing point
                    : 0;
                  return (
                    <Grid item xs={12} sm={6} md={4} key={region._id}>
                      <Card elevation={4} sx={{ height: '100%', borderRadius: 3 }}>
                        <CardActionArea onClick={() => navigate(`/region/${region._id}`)}>
                          <CardContent sx={{ textAlign: 'center', py: 5 }}>
                            <MapIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
                            <Typography variant="h6" fontWeight={700} gutterBottom>
                              {region.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {pointCount} boundary points
                            </Typography>
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </>
          )}

          {/* Upload Form */}
          {/* <Typography variant="h4" fontWeight={700} color="success.dark" sx={{ mb: 4 }}>
            Contribute Data
          </Typography>
          <Paper elevation={8} sx={{ borderRadius: 4, mb: 8 }}>
            <UploadForm biodiversityId={id} onUploadSuccess={handleUploadSuccess} />
          </Paper> */}

          {/* Records & Graphs */}
          <Typography variant="h4" fontWeight={700} color="success.dark" sx={{ mb: 4 }}>
            Monitoring Records & Trends (All Regions)
          </Typography>
          <RecordsAndGraphs biodiversityId={id} key={refreshKey} />
        </Container>
      </Box>

      {/* Add Region Modal */}
      <Dialog open={addRegionOpen} onClose={() => setAddRegionOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Add New Region to "{biodiversity.name}"
        </DialogTitle>
        <DialogContent dividers>
          {regionError && <Alert severity="error" sx={{ mb: 3 }}>{regionError}</Alert>}

          <Stack spacing={4} sx={{ pt: regionError ? 0 : 2 }}>
            <TextField
              label="Region Name"
              value={regionName}
              onChange={(e) => setRegionName(e.target.value)}
              fullWidth
              required
              autoFocus
            />

            <Typography variant="h6" fontWeight={600}>
              Coordinates (Minimum 4 points)
            </Typography>

            {coordinates.map((coord, index) => (
              <Grid container spacing={2} key={index} alignItems="center">
                <Grid item xs={5}>
                  <TextField
                    label={`Longitude ${index + 1}`}
                    value={coord.lng}
                    onChange={(e) => handleCoordinateChange(index, 'lng', e.target.value)}
                    fullWidth
                    type="number"
                    inputProps={{ step: 'any' }}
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
                  />
                </Grid>
                <Grid item xs={2}>
                  {index >= 4 && (
                    <IconButton onClick={() => handleRemoveCoordinate(index)} color="error">
                      <RemoveIcon />
                    </IconButton>
                  )}
                </Grid>
              </Grid>
            ))}

            <Button variant="outlined" startIcon={<AddIcon />} onClick={handleAddCoordinate}>
              Add Coordinate
            </Button>

            <Typography variant="body2" color="text.secondary">
              Valid ranges: Longitude -180 to +180, Latitude -90 to +90
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddRegionOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddRegion} color="success">
            Create Region
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BiodiversityDetailPage;