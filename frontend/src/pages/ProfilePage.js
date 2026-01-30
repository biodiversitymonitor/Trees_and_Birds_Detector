// src/pages/ProfilePage.js
import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Avatar,
  Container,
} from '@mui/material';
import { AuthContext } from '../contexts/AuthContext';
import api from '../services/api';
import Header from '../components/Header';

const ProfilePage = () => {
  const { user: currentUser, setUser } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: '',
  });
  const [message, setMessage] = useState({ text: '', severity: '' });
  const [loading, setLoading] = useState(true);

  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        password: '',
        role: currentUser.role || 'user',
      });
      setSelectedUserId(currentUser._id || '');
      setLoading(false);
    }

    if (isAdmin) {
      fetchAllUsers();
    }
  }, [currentUser]);

  const fetchAllUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      // console.log("res data",res.data);      
      setUsers(res.data.data);
    } catch (err) {
      setMessage({ text: 'Failed to load users list', severity: 'error' });
    }
  };

  const loadUserData = async (userId) => {
    if (!userId) return;
    try {
      const res = await api.get(`/auth/users/${userId}`);
      const user = res.data;
      setFormData({
        name: user.name || '',
        email: user.email || '',
        password: '',
        role: user.role || 'user',
      });
    } catch (err) {
      setMessage({ text: 'Failed to load user data', severity: 'error' });
    }
  };

  const handleUserSelect = (e) => {
    const id = e.target.value;
    setSelectedUserId(id);
    if (id) {
      loadUserData(id);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', severity: '' });

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
    };
    if (formData.password) payload.password = formData.password;
    if (isAdmin) payload.role = formData.role;

    try {
      const res = await api.put(`/auth/users/${selectedUserId}`, payload);
      setMessage({ text: 'Profile updated successfully!', severity: 'success' });

      // Update current user in context if editing self
      if (selectedUserId === currentUser._id) {
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
      }

      if (isAdmin) fetchAllUsers();
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || 'Update failed. Please try again.',
        severity: 'error',
      });
    }
  };

  if (loading) {
    return (
      <Box>
        <Header />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
          <CircularProgress size={60} thickness={5} color="success" />
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <Header />

      <Box
        sx={{
          bgcolor: 'grey.50',
          minHeight: '100vh',
          py: { xs: 4, md: 6 },
        }}
      >
        <Container maxWidth="md">
          {/* Page Title */}
          <Typography
            variant="h3"
            fontWeight={800}
            textAlign="center"
            gutterBottom
            sx={{
              background: 'linear-gradient(90deg, #1b5e20, #4caf50)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 5,
              fontSize: { xs: '2.5rem', md: '3.5rem' },
            }}
          >
            {isAdmin ? 'Manage User Profile' : 'My Profile'}
          </Typography>

          {/* Success/Error Message */}
          {message.text && (
            <Alert
              severity={message.severity}
              onClose={() => setMessage({ text: '', severity: '' })}
              sx={{
                mb: 4,
                borderRadius: 3,
                maxWidth: 600,
                mx: 'auto',
                fontSize: '1rem',
              }}
            >
              {message.text}
            </Alert>
          )}

          {/* Admin: User Selector */}
          {/* {isAdmin && (
            <Paper
              elevation={6}
              sx={{
                borderRadius: 3,
                p: 4,
                mb: 5,
                maxWidth: 600,
                mx: 'auto',
                bgcolor: 'background.paper',
              }}
            >
              <Typography variant="h6" fontWeight={600} gutterBottom color="success.dark">
                Select User to Edit
              </Typography>
              <FormControl fullWidth>
                <InputLabel>Choose a user</InputLabel>
                <Select value={selectedUserId} onChange={handleUserSelect} label="Choose a user">
                  {users.map((u) => (
                    <MenuItem key={u._id} value={u._id}>
                      <Stack direction="row" alignItems="center" gap={2}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: u.role === 'admin' ? 'success.main' : 'primary.main' }}>
                          {u.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body1" fontWeight={500}>
                            {u.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {u.email} • {u.role === 'admin' ? 'Administrator' : 'Standard User'}
                          </Typography>
                        </Box>
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Paper>
          )} */}

          {/* Profile Edit Form */}
          <Paper
            elevation={8}
            sx={{
              borderRadius: 4,
              p: { xs: 4, md: 6 },
              maxWidth: 600,
              mx: 'auto',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'grey.200',
            }}
          >
            <Stack alignItems="center" spacing={2} sx={{ mb: 4 }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: 'success.main',
                  fontSize: '2.5rem',
                  fontWeight: 600,
                }}
              >
                {formData.name.charAt(0).toUpperCase() || 'U'}
              </Avatar>
              <Typography variant="h5" fontWeight={700} color="success.dark">
                {formData.name || 'User Profile'}
              </Typography>
            </Stack>

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={3}>
                <TextField
                  label="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  fullWidth
                  required
                />

                <TextField
                  label="Email Address"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  fullWidth
                  required
                />

                {isAdmin && (
                  <FormControl fullWidth>
                    <InputLabel>User Role</InputLabel>
                    <Select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      label="User Role"
                    >
                      <MenuItem value="user">Standard User</MenuItem>
                      <MenuItem value="admin">Administrator</MenuItem>
                    </Select>
                  </FormControl>
                )}

                <TextField
                  label="New Password (optional)"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  fullWidth
                  helperText="Leave blank to keep current password"
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  sx={{
                    py: 1.8,
                    mt: 2,
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    borderRadius: 3,
                    bgcolor: 'success.main',
                    '&:hover': {
                      bgcolor: 'success.dark',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 10px 25px rgba(46,125,50,0.3)',
                    },
                  }}
                >
                  Save Changes
                </Button>
              </Stack>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
};

export default ProfilePage;