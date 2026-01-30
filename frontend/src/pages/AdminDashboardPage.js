// src/pages/AdminDashboardPage.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Avatar,
  Stack,
  Grid,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  PersonAdd as PersonAddIcon,
  Map as MapIcon,
  AddCircleOutline as AddCoordIcon,
  RemoveCircleOutline as RemoveCoordIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import Swal from 'sweetalert2';
import api from '../services/api';
import Header from '../components/Header';

const AdminDashboardPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [users, setUsers] = useState([]);
  const [biodiversities, setBiodiversities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [addForm, setAddForm] = useState({ name: '', email: '', password: '', role: 'user' });

  const [editUserOpen, setEditUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editAreaOpen, setEditAreaOpen] = useState(false);
  const [editingArea, setEditingArea] = useState(null);

  const [regionModalOpen, setRegionModalOpen] = useState(false);
  const [selectedBiodiversity, setSelectedBiodiversity] = useState(null);
  const [regions, setRegions] = useState([]);
  const [editRegionOpen, setEditRegionOpen] = useState(false);
  const [editingRegion, setEditingRegion] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, bioRes] = await Promise.all([
        api.get('/auth/users'),
        api.get('/biodiversities'),
      ]);      
      setUsers(usersRes.data.data);
      setBiodiversities(bioRes.data);
      setLoading(false);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed to load dashboard data',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 4000,
        timerProgressBar: true,
      });
      setLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', addForm);
      Swal.fire({
        icon: 'success',
        title: 'New user added!',
        text: 'The user has been created successfully.',
        position: 'center',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        backdrop: 'rgba(0,0,0,0.4)',
        customClass: {
          popup: 'swal2-rounded swal2-shadow'
        },
        showClass: {
          popup: 'animate__animated animate__fadeInUp'
        },
        hideClass: {
          popup: 'animate__animated animate__fadeOutDown'
        }
      });
      setAddForm({ name: '', email: '', password: '', role: 'user' });
      fetchData();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: err.response?.data?.message || 'Failed to create user',
        toast: true,
        timer: 5000,
      });
    }
  };

  const handleEditUser = async () => {
    try {
      const updateData = {
        name: editingUser.name,
        email: editingUser.email,
        role: editingUser.role,
      };
      if (editingUser.password) updateData.password = editingUser.password;

      await api.put(`/auth/users/${editingUser._id}`, updateData);
      Swal.fire({ icon: 'success', title: 'User updated!', toast: true, timer: 3000 });
      setEditUserOpen(false);
      fetchData();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed to update user', toast: true, timer: 5000 });
    }
  };

  const handleDeleteUser = async (id, name) => {
    const result = await Swal.fire({
      title: 'Delete User?',
      text: `Permanently delete "${name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d32f2f',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete',
    });
    if (result.isConfirmed) {
      try {
        await api.delete(`/auth/users/${id}`);
        Swal.fire({ icon: 'success', title: 'User deleted', toast: true, timer: 3000 });
        fetchData();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed to delete user', toast: true, timer: 5000 });
      }
    }
  };

  // Normalize: remove closing duplicate if present
  const normalizeCoordsForEdit = (coords) => {
    if (!coords || coords.length === 0) return [];
    const first = coords[0];
    const last = coords[coords.length - 1];
    if (coords.length > 3 && first[0] === last[0] && first[1] === last[1]) {
      return coords.slice(0, -1);
    }
    return coords;
  };

  const handleEditArea = async () => {
    const trimmedName = editingArea.name.trim();
    const trimmedState = editingArea.state?.trim() || '';
    const trimmedCountry = editingArea.country?.trim() || '';

    if (!trimmedName) return Swal.fire({ icon: 'warning', title: 'Area name is required' });
    if (!trimmedState || !trimmedCountry) return Swal.fire({ icon: 'warning', title: 'State and Country required' });

    const filledCoords = editingArea.coordinates.filter(c => c.lng.trim() && c.lat.trim());
    if (filledCoords.length < 4) return Swal.fire({ icon: 'error', title: 'Minimum 4 coordinates required' });

    const allValid = filledCoords.every(c => {
      const lng = parseFloat(c.lng);
      const lat = parseFloat(c.lat);
      return !isNaN(lng) && !isNaN(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
    });
    if (!allValid) return Swal.fire({ icon: 'error', title: 'Invalid coordinates', text: 'Lng: -180 to 180 | Lat: -90 to 90' });

    let closedCoords = filledCoords.map(c => [parseFloat(c.lng), parseFloat(c.lat)]);
    const first = closedCoords[0];
    if (closedCoords[closedCoords.length - 1][0] !== first[0] || closedCoords[closedCoords.length - 1][1] !== first[1]) {
      closedCoords.push(first);
    }

    try {
      await api.put(`/biodiversities/${editingArea._id}`, {
        name: trimmedName,
        location: editingArea.location?.trim() || '',
        district: editingArea.district?.trim() || '',
        state: trimmedState,
        country: trimmedCountry,
        coordinates: closedCoords,
      });
      Swal.fire({ icon: 'success', title: 'Area updated successfully', toast: true, timer: 3000 });
      setEditAreaOpen(false);
      fetchData();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: err.response?.data?.message || 'Update failed',
        toast: true,
        timer: 5000,
      });
    }
  };

  const handleDeleteArea = async (id, areaName) => {
    const result = await Swal.fire({
      title: 'Delete Area?',
      html: `Permanently delete <strong>"${areaName}"</strong> and all records?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d32f2f',
      confirmButtonText: 'Delete Everything',
    });
    if (result.isConfirmed) {
      try {
        await api.delete(`/biodiversities/${id}`);
        Swal.fire({ icon: 'success', title: 'Area deleted', toast: true, timer: 3000 });
        fetchData();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Delete failed', toast: true, timer: 5000 });
      }
    }
  };

  const openRegionManager = async (biodiversity) => {
    setSelectedBiodiversity(biodiversity);
    try {
      const res = await api.get(`/regions/biodiversity/${biodiversity._id}`);
      setRegions(res.data);
    } catch (err) {
      setRegions([]);
    }
    setRegionModalOpen(true);
  };

  const handleOpenEditRegion = (region) => {
    const rawCoords = region.coordinates || [];
    const openCoords = normalizeCoordsForEdit(rawCoords);
    const coordsForEdit = openCoords.length > 0
      ? openCoords.map(([lng, lat]) => ({ lng: lng.toString(), lat: lat.toString() }))
      : [{ lng: '', lat: '' }, { lng: '', lat: '' }, { lng: '', lat: '' }];

    setEditingRegion({ ...region, coordinates: coordsForEdit });
    setEditRegionOpen(true);
  };

  const handleEditRegion = async () => {
    const trimmedName = editingRegion.name.trim();
    if (!trimmedName) return Swal.fire({ icon: 'warning', title: 'Region name is required' });

    const filledCoords = editingRegion.coordinates.filter(c => c.lng.trim() && c.lat.trim());
    if (filledCoords.length < 3) return Swal.fire({ icon: 'error', title: 'Minimum 3 coordinates required' });

    const allValid = filledCoords.every(c => {
      const lng = parseFloat(c.lng);
      const lat = parseFloat(c.lat);
      return !isNaN(lng) && !isNaN(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
    });
    if (!allValid) return Swal.fire({ icon: 'error', title: 'Invalid coordinates' });

    let closedCoords = filledCoords.map(c => [parseFloat(c.lng), parseFloat(c.lat)]);
    const first = closedCoords[0];
    if (closedCoords[closedCoords.length - 1][0] !== first[0] || closedCoords[closedCoords.length - 1][1] !== first[1]) {
      closedCoords.push(first);
    }

    try {
      await api.put(`/regions/${editingRegion._id}`, {
        name: trimmedName,
        coordinates: closedCoords,
      });
      Swal.fire({ icon: 'success', title: 'Region updated', toast: true, timer: 3000 });
      setEditRegionOpen(false);
      setEditingRegion(null);
      openRegionManager(selectedBiodiversity);
    } catch (err) {
      // Handle overlap error from backend in Swal
      const message = err.response?.data?.message || 'Update failed';
      Swal.fire({
        icon: 'error',
        title: message.includes('overlap') ? 'Region Overlap Detected' : 'Error',
        text: message.includes('overlap')
          ? 'This region overlaps with another region in the same biodiversity area. Please adjust coordinates.'
          : message,
        toast: true,
        timer: 6000,
      });
    }
  };

  const handleDeleteRegion = async (id, name) => {
    const result = await Swal.fire({
      title: 'Delete Region?',
      text: `Permanently delete "${name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d32f2f',
    });
    if (result.isConfirmed) {
      try {
        await api.delete(`/regions/${id}`);
        Swal.fire({ icon: 'success', title: 'Region deleted', toast: true, timer: 3000 });
        openRegionManager(selectedBiodiversity);
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Delete failed', toast: true, timer: 5000 });
      }
    }
  };

  const handleAddAreaCoord = () => {
    setEditingArea(prev => ({
      ...prev,
      coordinates: [...prev.coordinates, { lng: '', lat: '' }],
    }));
  };

  const handleRemoveAreaCoord = (index) => {
    if (editingArea.coordinates.length > 4) {
      setEditingArea(prev => ({
        ...prev,
        coordinates: prev.coordinates.filter((_, i) => i !== index),
      }));
    }
  };

  const handleAreaCoordChange = (index, field, value) => {
    setEditingArea(prev => {
      const newCoords = [...prev.coordinates];
      newCoords[index][field] = value;

      return { ...prev, coordinates: newCoords };
    });
  };

  const handleAddRegionCoord = () => {
    setEditingRegion(prev => ({
      ...prev,
      coordinates: [...prev.coordinates, { lng: '', lat: '' }],
    }));
  };

  const handleRemoveRegionCoord = (index) => {
    if (editingRegion.coordinates.length > 3) {
      setEditingRegion(prev => ({
        ...prev,
        coordinates: prev.coordinates.filter((_, i) => i !== index),
      }));
    }
  };

  const handleRegionCoordChange = (index, field, value) => {
    setEditingRegion(prev => {
      const newCoords = [...prev.coordinates];
      newCoords[index][field] = value;
      // Auto-sync first point to last point
      return { ...prev, coordinates: newCoords };
    });
  };

  if (loading) {
    return (
      <Box>
        <Header />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
          <CircularProgress size={60} thickness={5} color="success" />
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <Header />
      <Box component="main" sx={{ px: { xs: 2, sm: 4, md: 6, lg: 10 }, py: 6 }}>
        <Typography
          variant="h3"
          fontWeight={800}
          gutterBottom
          sx={{
            background: 'linear-gradient(90deg, #1b5e20, #4caf50)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 5,
            textAlign: { xs: 'center', md: 'left' },
          }}
        >
          Admin Dashboard
        </Typography>

        {/* Add New User */}
        <Paper elevation={8} sx={{ borderRadius: 4, p: { xs: 3, md: 5 }, mb: 7 }}>
          <Stack direction="row" alignItems="center" gap={2} sx={{ mb: 4 }}>
            <PersonAddIcon sx={{ fontSize: 40, color: 'success.main' }} />
            <Typography variant="h5" fontWeight={700} color="success.dark">
              Add New User
            </Typography>
          </Stack>
          <Box component="form" onSubmit={handleAddUser} sx={{ maxWidth: 600, mx: 'auto' }}>
            <Stack spacing={3}>
              <TextField label="Full Name" value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} required fullWidth />
              <TextField label="Email" type="email" value={addForm.email} onChange={e => setAddForm({ ...addForm, email: e.target.value })} required fullWidth />
              <TextField label="Password" type="password" value={addForm.password} onChange={e => setAddForm({ ...addForm, password: e.target.value })} required fullWidth helperText="Min 6 characters" />
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select value={addForm.role} onChange={e => setAddForm({ ...addForm, role: e.target.value })}>
                  <MenuItem value="user">Standard User</MenuItem>
                  <MenuItem value="admin">Administrator</MenuItem>
                </Select>
              </FormControl>
              <Button type="submit" variant="contained" size="large" sx={{ py: 1.8 }}>Create User</Button>
            </Stack>
          </Box>
        </Paper>

        {/* Manage Users */}
        <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 3, color: 'success.dark' }}>
          Manage Users
        </Typography>
        <Paper elevation={6} sx={{ borderRadius: 4, overflow: 'hidden', mb: 7 }}>
          <TableContainer sx={{ maxHeight: 600 }}>
            <Table stickyHeader size={isMobile ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>User</TableCell>
                  <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Email</TableCell>
                  <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Role</TableCell>
                  <TableCell align="center" sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map(u => (
                  <TableRow key={u._id} hover>
                    <TableCell>
                      <Stack direction="row" alignItems="center" gap={2}>
                        <Avatar sx={{ bgcolor: u.role === 'admin' ? 'success.main' : 'primary.main' }}>
                          {u.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Typography fontWeight={600}>{u.name}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Chip label={u.role === 'admin' ? 'Administrator' : 'User'} color={u.role === 'admin' ? 'success' : 'default'} variant="filled" />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton onClick={() => { setEditingUser({ ...u, password: '' }); setEditUserOpen(true); }}>
                        <EditIcon color="primary" />
                      </IconButton>
                      <IconButton color="error" onClick={() => handleDeleteUser(u._id, u.name)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Manage Biodiversity Areas */}
        <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 3, color: 'success.dark' }}>
          Manage Biodiversity Areas
        </Typography>
        <Paper elevation={6} sx={{ borderRadius: 4, overflow: 'hidden' }}>
          <TableContainer sx={{ maxHeight: 600 }}>
            <Table stickyHeader size={isMobile ? 'small' : 'medium'}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Area Name</TableCell>
                  <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Location</TableCell>
                  <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Created</TableCell>
                  <TableCell align="center" sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {biodiversities.map(b => (
                  <TableRow key={b._id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{b.name}</TableCell>
                    <TableCell>{b.location || <em>No location</em>}</TableCell>
                    <TableCell>{new Date(b.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell align="center">
                      <IconButton onClick={() => openRegionManager(b)} title="Manage Regions">
                        <MapIcon color="success" />
                      </IconButton>
                      <IconButton onClick={() => {
                        const rawCoords = b.coordinates || [];
                        const editableCoords = rawCoords.length > 1 ? rawCoords.slice(0, -1) : rawCoords;
                        const coordsForEdit = editableCoords.length > 0
                          ? editableCoords.map(([lng, lat]) => ({ lng: lng.toString(), lat: lat.toString() }))
                          : Array(4).fill({ lng: '', lat: '' });
                        setEditingArea({ ...b, coordinates: coordsForEdit });
                        setEditAreaOpen(true);
                      }}>
                        <EditIcon color="primary" />
                      </IconButton>
                      <IconButton color="error" onClick={() => handleDeleteArea(b._id, b.name)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Region Management Dialog */}
        <Dialog open={regionModalOpen} onClose={() => setRegionModalOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Regions in "{selectedBiodiversity?.name}"
          </DialogTitle>
          <DialogContent dividers>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Region Name</strong></TableCell>
                    <TableCell><strong>Coordinates</strong></TableCell>
                    <TableCell align="center"><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {regions.length === 0 ? (
                    <TableRow><TableCell colSpan={3} align="center"><em>No regions yet</em></TableCell></TableRow>
                  ) : (
                    regions.map(r => {
                      const openCount = r.coordinates ? normalizeCoordsForEdit(r.coordinates).length : 0;
                      return (
                        <TableRow key={r._id}>
                          <TableCell>{r.name}</TableCell>
                          <TableCell>{openCount > 0 ? `${openCount} points` : '—'}</TableCell>
                          <TableCell align="center">
                            <IconButton onClick={() => handleOpenEditRegion(r)}>
                              <EditIcon color="primary" />
                            </IconButton>
                            <IconButton color="error" onClick={() => handleDeleteRegion(r._id, r.name)}>
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRegionModalOpen(false)} size="large">Close</Button>
          </DialogActions>
        </Dialog>

        {/* Edit Region Dialog */}
        <Dialog open={editRegionOpen} onClose={() => setEditRegionOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>Edit Region</DialogTitle>
          <IconButton onClick={() => setEditRegionOpen(false)} sx={{ position: 'absolute', right: 16, top: 16 }}>
            <CloseIcon />
          </IconButton>
          <DialogContent dividers>
            {editingRegion && (
              <Stack spacing={3} sx={{ pt: 2 }}>
                <TextField label="Region Name" fullWidth value={editingRegion.name} onChange={e => setEditingRegion({ ...editingRegion, name: e.target.value })} />
                <Typography variant="h6" fontWeight={600}>Boundary Coordinates (Min 3 points)</Typography>
                {editingRegion.coordinates.map((coord, index) => (
                  <Grid container spacing={2} key={index} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item xs={5}>
                      <TextField
                        label={`Longitude ${index + 1}`}
                        value={coord.lng}
                        onChange={e => handleRegionCoordChange(index, 'lng', e.target.value)}
                        fullWidth type="number" inputProps={{ step: 'any' }}
                      />
                    </Grid>
                    <Grid item xs={5}>
                      <TextField
                        label={`Latitude ${index + 1}`}
                        value={coord.lat}
                        onChange={e => handleRegionCoordChange(index, 'lat', e.target.value)}
                        fullWidth type="number" inputProps={{ step: 'any' }}
                      />
                    </Grid>
                    <Grid item xs={2}>
                      {index >= 3 && (
                        <IconButton onClick={() => handleRemoveRegionCoord(index)} color="error">
                          <RemoveCoordIcon />
                        </IconButton>
                      )}
                    </Grid>
                  </Grid>
                ))}
                <Button variant="outlined" startIcon={<AddCoordIcon />} onClick={handleAddRegionCoord}>
                  Add Coordinate
                </Button>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Valid ranges: Longitude -180 to +180 | Latitude -90 to +90
                </Typography>
              </Stack>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setEditRegionOpen(false)} size="large">Cancel</Button>
            <Button variant="contained" size="large" onClick={handleEditRegion} color="success">Save</Button>
          </DialogActions>
        </Dialog>

        {/* Edit Biodiversity Area Dialog */}
        <Dialog open={editAreaOpen} onClose={() => setEditAreaOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700, fontSize: '1.5rem' }}>Edit Biodiversity Area</DialogTitle>
          <IconButton onClick={() => setEditAreaOpen(false)} sx={{ position: 'absolute', right: 16, top: 16 }}>
            <CloseIcon />
          </IconButton>
          <DialogContent dividers>
            {editingArea && (
              <Stack spacing={3} sx={{ pt: 2 }}>
                <TextField label="Area Name" fullWidth value={editingArea.name} onChange={e => setEditingArea({ ...editingArea, name: e.target.value })} />
                <TextField label="Location (Optional)" fullWidth value={editingArea.location || ''} onChange={e => setEditingArea({ ...editingArea, location: e.target.value })} />
                <TextField label="District (Optional)" fullWidth value={editingArea.district || ''} onChange={e => setEditingArea({ ...editingArea, district: e.target.value })} />
                <TextField label="State" fullWidth value={editingArea.state || ''} onChange={e => setEditingArea({ ...editingArea, state: e.target.value })} />
                <TextField label="Country" fullWidth value={editingArea.country || ''} onChange={e => setEditingArea({ ...editingArea, country: e.target.value })} />
                <Typography variant="h6" fontWeight={600}>Boundary Coordinates (Min 4 points)</Typography>
                {editingArea.coordinates.map((coord, index) => (
                  <Grid container spacing={2} key={index} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item xs={5}>
                      <TextField
                        label={`Longitude ${index + 1}`}
                        value={coord.lng}
                        onChange={e => handleAreaCoordChange(index, 'lng', e.target.value)}
                        fullWidth type="number" inputProps={{ step: 'any' }}
                      />
                    </Grid>
                    <Grid item xs={5}>
                      <TextField
                        label={`Latitude ${index + 1}`}
                        value={coord.lat}
                        onChange={e => handleAreaCoordChange(index, 'lat', e.target.value)}
                        fullWidth type="number" inputProps={{ step: 'any' }}
                      />
                    </Grid>
                    <Grid item xs={2}>
                      {index >= 4 && (
                        <IconButton onClick={() => handleRemoveAreaCoord(index)} color="error">
                          <RemoveCoordIcon />
                        </IconButton>
                      )}
                    </Grid>
                  </Grid>
                ))}
                <Button variant="outlined" startIcon={<AddCoordIcon />} onClick={handleAddAreaCoord}>
                  Add Coordinate
                </Button>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Valid ranges: Longitude -180 to +180 | Latitude -90 to +90
                </Typography>
              </Stack>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setEditAreaOpen(false)} size="large">Cancel</Button>
            <Button variant="contained" size="large" onClick={handleEditArea} color="success">Save</Button>
          </DialogActions>
        </Dialog>

        {/* Edit User Dialog */}
        <Dialog open={editUserOpen} onClose={() => setEditUserOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>Edit User</DialogTitle>
          <DialogContent dividers>
            {editingUser && (
              <Stack spacing={3} sx={{ pt: 2 }}>
                <TextField label="Name" fullWidth value={editingUser.name} onChange={e => setEditingUser({ ...editingUser, name: e.target.value })} />
                <TextField label="Email" fullWidth value={editingUser.email} onChange={e => setEditingUser({ ...editingUser, email: e.target.value })} />
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select value={editingUser.role} onChange={e => setEditingUser({ ...editingUser, role: e.target.value })}>
                    <MenuItem value="user">User</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="New Password (optional)"
                  type="password"
                  fullWidth
                  value={editingUser.password || ''}
                  onChange={e => setEditingUser({ ...editingUser, password: e.target.value })}
                  helperText="Leave blank to keep current"
                />
              </Stack>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setEditUserOpen(false)}>Cancel</Button>
            <Button variant="contained" color="success" onClick={handleEditUser}>Save</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default AdminDashboardPage;