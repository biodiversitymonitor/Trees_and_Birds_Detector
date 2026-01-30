// src/pages/LoginPage.jsx
import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  IconButton,
  InputAdornment,
  Stack,
  Checkbox,
  FormControlLabel,
  Divider,
  CircularProgress,
  Fade,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Auto-clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setError('');
    setLoading(true);

    try {
      const result = await login(email.trim(), password);
      if (!result.success) {
        setError(result.message || 'Invalid email or password.');
      }
    } catch (err) {
      setError('Connection error. Try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        height: '100vh',
        background: 'linear-gradient(135deg, #e8f5e9 0%, #dcedc8 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={8}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 4,
            bgcolor: 'white',
            maxWidth: 400,
            mx: 'auto',
            boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
            transition: 'transform 0.3s ease',
            '&:hover': { transform: 'translateY(-4px)' },
          }}
        >
          {/* Header */}
          <Stack alignItems="center" spacing={1.5} sx={{ mb: 3 }}>
            <Box
              sx={{
                bgcolor: '#4caf50',
                borderRadius: '50%',
                p: 2,
                boxShadow: '0 6px 16px rgba(76,175,80,0.3)',
              }}
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/4249/4249792.png" // Modern leaf icon
                alt="Logo"
                style={{ width: 60, height: 60 }}
              />
            </Box>

            <Typography
              variant="h5"
              fontWeight={700}
              sx={{
                background: 'linear-gradient(90deg, #1b5e20, #4caf50)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Biodiversity Monitor
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Sign in to continue
            </Typography>
          </Stack>

          {/* Tighter reserved space for error (no big gap) */}
          <Box sx={{ minHeight: 48, mb: 2 }}>
            <Fade in={!!error} timeout={400}>
              <Alert severity="error" variant="outlined" sx={{ borderRadius: 2, py: 0.75, fontSize: '0.85rem' }}>
                {error}
              </Alert>
            </Fade>
          </Box>

          {/* Form – very tight spacing */}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2}>
              <TextField
                label="Email Address"
                type="email"
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                required
                variant="outlined"
                size="small"
                disabled={loading}
              />

              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                variant="outlined"
                size="small"
                disabled={loading}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                      >
                        {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: -0.5 }}>
                <FormControlLabel
                  control={
                    <Checkbox size="small" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} disabled={loading} />
                  }
                  label={<Typography variant="caption">Remember me</Typography>}
                  sx={{ m: 0 }}
                />

                <RouterLink
                  to="/forgot-password"
                  style={{ color: '#2e7d32', fontSize: '0.8rem', fontWeight: 500 }}
                >
                  Forgot password?
                </RouterLink>
              </Stack>

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="medium"
                disabled={loading}
                sx={{
                  py: 1.1,
                  mt: 0.5,
                  bgcolor: 'success.main',
                  '&:hover': { bgcolor: 'success.dark' },
                }}
              >
                {loading ? <CircularProgress size={22} /> : 'Sign In'}
              </Button>
            </Stack>
          </Box>

          <Divider sx={{ my: 2.5, color: 'text.secondary' }}>OR</Divider>

          <Typography variant="caption" align="center" color="text.secondary">
            Don't have an account?{' '}
            <RouterLink to="/register" style={{ color: '#2e7d32', fontWeight: 600 }}>
              Contact Administrator
            </RouterLink>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;