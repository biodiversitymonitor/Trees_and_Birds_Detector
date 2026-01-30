// src/pages/ForgotPassword.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Stack,
  CircularProgress,
} from '@mui/material';
import { EmailOutlined } from '@mui/icons-material';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Auto-redirect to login after 5 seconds when success message appears
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        navigate('/login');
      }, 5000); // 5000ms = 5 seconds

      return () => clearTimeout(timer); // Cleanup on unmount
    }
  }, [message, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(
          'If an account exists with this email, you will receive reset instructions. Redirecting to login in 5 seconds...'
        );
      } else {
        setError(data.message || 'Something went wrong');
      }
    } catch (err) {
      setError('Network error. Please try again later.');
    } finally {
      setLoading(false);
    }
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
      }}
    >
      <Container maxWidth="xs">
        <Paper elevation={6} sx={{ p: 5, borderRadius: 4 }}>
          <Stack alignItems="center" spacing={3} sx={{ mb: 5 }}>
            <EmailOutlined sx={{ fontSize: 60, color: 'success.main' }} />
            <Typography variant="h5" fontWeight={600}>
              Reset your password
            </Typography>
            <Typography color="text.secondary" align="center">
              Enter your email address and we'll send you a link to reset your password
            </Typography>
          </Stack>

          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          {message && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {message}
            </Alert>
          )}

          {!message && (
            <form onSubmit={handleSubmit}>
              <Stack spacing={3}>
                <TextField
                  label="Email address"
                  type="email"
                  fullWidth
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                  disabled={loading}
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading}
                  sx={{ py: 1.5 }}
                >
                  {loading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    'Send Reset Link'
                  )}
                </Button>

                <Box textAlign="center">
                  <Button
                    variant="text"
                    color="success"
                    onClick={() => navigate('/login')}
                    sx={{ textTransform: 'none', fontWeight: 500 }}
                  >
                    ← Back to Login
                  </Button>
                </Box>
              </Stack>
            </form>
          )}
        </Paper>
      </Container>
    </Box>
  );
}