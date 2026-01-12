// src/pages/DashboardPage.js
import React from 'react';
import Header from '../components/Header';
import BiodiversityList from '../components/BiodiversityList';
import { Box, Container, Typography, Stack, Paper, alpha } from '@mui/material';
import { Forest as ForestIcon } from '@mui/icons-material';

const DashboardPage = () => {
  return (
    <Box>
      <Header />

      <Box
        sx={{
          bgcolor: 'grey.50',
          minHeight: '100vh',
        }}
      >
        <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
          {/* Hero Section - Compact Version */}
          <Paper
            elevation={4}
            sx={{
              borderRadius: { xs: 4, md: 6 },
              p: { xs: 4, md: 6 },
              mb: 8,
              bgcolor: 'background.paper',
              background: `linear-gradient(135deg, ${alpha('#e8f5e8', 0.9)}, ${alpha('#f1f8e9', 1)})`,
              border: '1px solid',
              borderColor: 'grey.200',
              textAlign: 'center',
              overflow: 'hidden',
            }}
          >
            <Stack direction="column" spacing={3} alignItems="center">
              <ForestIcon sx={{ fontSize: { xs: 60, md: 90 }, color: 'success.main' }} />

              <Typography
                variant="h1"
                component="h1"
                fontWeight={800}
                sx={{
                  fontSize: { xs: '2.25rem', md: '3.5rem' },
                  background: 'linear-gradient(90deg, #1b5e20, #388e3c, #4caf50)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.5px',
                  lineHeight: 1.15,
                }}
              >
                Biodiversity Areas
              </Typography>

              <Typography
                variant="h6"
                component="p"
                color="text.secondary"
                sx={{
                  maxWidth: 800,
                  fontWeight: 500,
                  lineHeight: 1.7,
                  fontSize: { xs: '1rem', md: '1.15rem' },
                  px: { xs: 2, md: 0 },
                }}
              >
                Explore protected ecosystems worldwide. Monitor trees and birds with AI-powered image analysis. 
                Click any area below to view records, upload images, define regions, and track trends.
              </Typography>
            </Stack>
          </Paper>

          {/* Biodiversity List */}
          <BiodiversityList />
        </Container>
      </Box>
    </Box>
  );
};

export default DashboardPage;