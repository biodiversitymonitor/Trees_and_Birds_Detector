// src/pages/LoginPage.js
import React, { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Stack,
} from '@mui/material';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    if (!result.success) {
      setError(result.message || 'Invalid email or password');
    }
    setLoading(false);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'grey.50',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 4,
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={10}
          sx={{
            borderRadius: 3,
            p: { xs: 3, sm: 4 },
            width: '100%',
            maxWidth: 420,
            mx: 'auto',
            textAlign: 'center',
          }}
        >
          {/* Fixed Leaf Logo + Title */}
          <Stack alignItems="center" spacing={1.5} sx={{ mb: 3 }}>
            <img
              src="https://cdn-icons-png.flaticon.com/512/4249/4249792.png"
              alt="Leaf logo"
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                backgroundColor: '#4caf50',
                padding: 10,
              }}
            />

            <Typography
              variant="h4"
              fontWeight={700}
              sx={{
                background: 'linear-gradient(90deg, #1b5e20, #4caf50)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Biodiversity Monitor
            </Typography>

            <Typography variant="body1" color="text.secondary">
              Sign in to continue
            </Typography>
          </Stack>

          {/* Error */}
          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2.5}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                sx={{
                  py: 1.5,
                  fontWeight: 600,
                  borderRadius: 2,
                  bgcolor: 'success.main',
                  '&:hover': { bgcolor: 'success.dark' },
                }}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </Stack>
          </Box>

          {/* Demo Credentials */}
          <Box sx={{ mt: 3, fontSize: '0.875rem', color: 'text.secondary' }}>
            <Typography variant="caption" display="block" gutterBottom>
              <strong>Demo accounts:</strong>
            </Typography>
            <Typography variant="caption" display="block">
              Admin: admin@example.com / admin123
            </Typography>
            <Typography variant="caption" display="block">
              User: john@example.com / john123
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;