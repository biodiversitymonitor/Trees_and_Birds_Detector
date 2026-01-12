// src/pages/NotFoundPage.js
import React from 'react';
import { Box, Typography, Button, Container, Stack } from '@mui/material';
import { ErrorOutline as ErrorIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Box>
      <Header />
      <Container maxWidth="md">
        <Box
          sx={{
            minHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            py: 8,
          }}
        >
          <ErrorIcon sx={{ fontSize: 120, color: 'error.main', mb: 4 }} />

          <Typography
            variant="h2"
            fontWeight={800}
            gutterBottom
            sx={{
              fontSize: { xs: '3rem', md: '4.5rem' },
              background: 'linear-gradient(90deg, #d32f2f, #f44336)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            404
          </Typography>

          <Typography variant="h4" fontWeight={600} color="text.primary" gutterBottom>
            Page Not Found
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 6, maxWidth: 600 }}>
            Oops! The page you're looking for doesn't exist. It might have been moved or deleted.
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/')}
              sx={{
                px: 5,
                py: 1.5,
                fontSize: '1.1rem',
                bgcolor: 'success.main',
                '&:hover': { bgcolor: 'success.dark' },
              }}
            >
              Go to Home
            </Button>

            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate(-1)}
              sx={{ px: 5, py: 1.5, fontSize: '1.1rem' }}
            >
              Go Back
            </Button>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

export default NotFoundPage;