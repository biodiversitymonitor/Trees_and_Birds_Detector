// src/pages/RegionDetailPage.js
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
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, Map as MapIcon } from '@mui/icons-material';
import api from '../services/api';
import Header from '../components/Header';
import UploadForm from '../components/UploadForm';
import RecordsAndGraphs from '../components/RecordsAndGraphs';

const RegionDetailPage = () => {
  const { regionId } = useParams();
  const navigate = useNavigate();

  const [region, setRegion] = useState(null);
  const [biodiversity, setBiodiversity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      if (!regionId) {
        setError(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const regionRes = await api.get(`/regions/${regionId}`);
        const regionData = regionRes.data;
        setRegion(regionData);

        const bioId = regionData.biodiversity?._id || regionData.biodiversity;

        if (bioId) {
          const bioRes = await api.get(`/biodiversities/${bioId}`);
          setBiodiversity(bioRes.data);
        }
      } catch (err) {
        console.error('Failed to load region data:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [regionId]);

  const handleUploadSuccess = () => {
    setRefreshKey(prev => prev + 1);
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

  if (error || !region) {
    return (
      <Box>
        <Header />
        <Container maxWidth="lg" sx={{ py: 10, textAlign: 'center' }}>
          <Typography variant="h4" color="error" gutterBottom>
            Region Not Found
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>
            The region may have been deleted or the link is invalid.
          </Typography>
          <Button variant="contained" color="success" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </Container>
      </Box>
    );
  }

  const pointCount = region.coordinates
    ? region.coordinates.length - (region.coordinates.length > 3 ? 1 : 0)
    : 0;

  const biodiversityId = region.biodiversity?._id || region.biodiversity;

  return (
    <Box>
      <Header />

      <Box sx={{ bgcolor: 'grey.50', minHeight: '100vh' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{ mb: 4 }}
          >
            Back to Biodiversity Area
          </Button>

          <Paper elevation={6} sx={{ borderRadius: 4, p: { xs: 4, md: 6 }, mb: 6 }}>
            <Stack direction="row" alignItems="center" gap={3} sx={{ mb: 3 }}>
              <MapIcon sx={{ fontSize: 60, color: 'success.main' }} />
              <div>
                <Typography
                  variant="h2"
                  fontWeight={800}
                  gutterBottom
                  sx={{
                    background: 'linear-gradient(90deg, #1b5e20, #4caf50)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {region.name}
                </Typography>
                {biodiversity && (
                  <Typography variant="h6" color="text.secondary">
                    Part of: {biodiversity.name}
                  </Typography>
                )}
              </div>
            </Stack>

            <Stack direction="row" spacing={3} sx={{ mt: 4 }}>
              <Chip label={`${pointCount} Boundary Points`} color="primary" size="large" />
              <Chip
                label="Records & graphs from the entire biodiversity area"
                color="info"
                variant="outlined"
                size="large"
              />
            </Stack>
          </Paper>

          {/* Boundary Coordinates Table */}
          {region.coordinates && region.coordinates.length > 0 && (
            <>
              <Typography variant="h5" fontWeight={700} color="success.dark" sx={{ mb: 3 }}>
                Boundary Coordinates
              </Typography>
              <TableContainer component={Paper} elevation={4} sx={{ mb: 8 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Point #</strong></TableCell>
                      <TableCell><strong>Longitude</strong></TableCell>
                      <TableCell><strong>Latitude</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {region.coordinates.slice(0, -1).map((coord, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>{coord[0].toFixed(6)}</TableCell>
                        <TableCell>{coord[1].toFixed(6)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {/* Upload Form Section */}
          <Typography variant="h4" fontWeight={700} color="success.dark" sx={{ mb: 4 }}>
            Contribute Data to this Region
          </Typography>
          <Paper elevation={8} sx={{ borderRadius: 4, mb: 8, p: 4 }}>
            {biodiversityId ? (
              <UploadForm regionId={regionId} biodiversityId={biodiversityId} onUploadSuccess={handleUploadSuccess} />
            ) : (
              <Typography color="text.secondary" align="center" sx={{ py: 6 }}>
                Cannot upload: No associated biodiversity area found.
              </Typography>
            )}
          </Paper>

          {/* Records & Graphs Section */}
          <Typography variant="h4" fontWeight={700} color="success.dark" sx={{ mb: 4 }}>
            Monitoring Records & Trends
          </Typography>
          <Paper elevation={4} sx={{ borderRadius: 4, p: 4 }}>
            {biodiversityId ? (
              <RecordsAndGraphs biodiversityId={biodiversityId} regionId={regionId} key={refreshKey} />
            ) : (
              <Typography color="text.secondary" align="center" sx={{ py: 8 }}>
                No records available.
              </Typography>
            )}
          </Paper>
        </Container>
      </Box>
    </Box>
  );
};

export default RegionDetailPage;