// src/components/UploadForm.js
import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Box,
  Button,
  Typography,
  LinearProgress,
  Alert,
  Stack,
  Chip,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Grid,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import api from '../services/api';

const UploadForm = ({ regionId, biodiversityId, onUploadSuccess }) => {
  const [files, setFiles] = useState([]);
  const [type, setType] = useState('tree');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Safety check - both IDs must be present
  if (!regionId || !biodiversityId) {
    return (
      <Paper elevation={6} sx={{ borderRadius: 4, p: 5, textAlign: 'center' }}>
        <Alert severity="error">
          Error: Missing region or biodiversity information. Upload form cannot be displayed.
        </Alert>
      </Paper>
    );
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      setFiles(acceptedFiles.map(file => Object.assign(file, {
        preview: URL.createObjectURL(file)
      })));
      setResult(null);
      setError('');
    },
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp'] },
    multiple: true,
  });

  const removeFile = (file) => {
    setFiles(files.filter(f => f !== file));
    URL.revokeObjectURL(file.preview);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Please select at least one image');
      return;
    }

    setUploading(true);
    setProgress(0);
    setError('');
    setResult(null);

    const formData = new FormData();

    files.forEach((file) => {
      formData.append('images', file, file.name);
    });

    formData.append('regionId', regionId);
    formData.append('biodiversityId', biodiversityId);
    formData.append('type', type);

    try {
      const res = await api.post('/uploads', formData, {
        onUploadProgress: (progressEvent) => {
          if (progressEvent.lengthComputable) {
            const percent = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percent);
          }
        },
      });

      // Extract record safely from response
      const uploadRecord = res.data.record || {
        totalCount: res.data.totalCount || 0,
        imageCount: files.length,
        type: type,
        date: new Date().toISOString(),
      };

      setResult(uploadRecord);

      onUploadSuccess?.();
      setFiles([]);

      console.log('Upload successful:', uploadRecord);

    } catch (err) {
      console.error('Upload error:', err);
      const message =
        err.response?.data?.message ||
        err.message ||
        'Upload failed. Please check your connection and try again.';
      setError(message);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const isTree = type === 'tree';

  return (
    <Paper
      elevation={6}
      sx={{
        borderRadius: 4,
        p: { xs: 3, md: 5 },
        bgcolor: 'background.paper',
        mb: 6,
      }}
    >
      <Typography
        variant="h5"
        fontWeight={700}
        gutterBottom
        color="success.dark"
        sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 1.5 }}
      >
        <UploadIcon sx={{ fontSize: 32 }} />
        Upload Images for Counting
      </Typography>

      {/* Type Selector */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          Select Count Type
        </Typography>
        <ToggleButtonGroup
          value={type}
          exclusive
          onChange={(e, newType) => newType && setType(newType)}
          aria-label="count type"
          sx={{
            bgcolor: 'grey.100',
            borderRadius: 3,
            overflow: 'hidden',
            '& .MuiToggleButton-root': {
              py: 1.5,
              px: 4,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '1rem',
              '&.Mui-selected': {
                bgcolor: isTree ? 'success.main' : 'primary.main',
                color: 'white',
                '&:hover': {
                  bgcolor: isTree ? 'success.dark' : 'primary.dark',
                },
              },
            },
          }}
        >
          <ToggleButton value="tree" aria-label="trees">
            🌳 Trees
          </ToggleButton>
          <ToggleButton value="bird" aria-label="birds">
            🦜 Birds
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Dropzone */}
      <Box
        {...getRootProps()}
        sx={{
          border: '3px dashed',
          borderColor: isDragActive ? (isTree ? 'success.main' : 'primary.main') : 'grey.400',
          borderRadius: 4,
          p: 6,
          textAlign: 'center',
          bgcolor: isDragActive ? (isTree ? 'success.50' : 'primary.50') : 'grey.50',
          cursor: 'pointer',
          transition: 'all 0.4s ease',
          '&:hover': {
            borderColor: isTree ? 'success.main' : 'primary.main',
            bgcolor: isTree ? 'success.50' : 'primary.50',
            transform: 'translateY(-4px)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          },
        }}
      >
        <input {...getInputProps()} />
        <UploadIcon
          sx={{
            fontSize: 64,
            color: isDragActive ? (isTree ? 'success.main' : 'primary.main') : 'grey.500',
            mb: 2,
          }}
        />
        <Typography variant="h6" fontWeight={600} gutterBottom>
          {isDragActive ? 'Drop your images here' : 'Drag & drop images here'}
        </Typography>
        <Typography color="text.secondary">
          or <strong>click to browse</strong> (multiple images supported)
        </Typography>
      </Box>

      {/* Image Previews */}
      {files.length > 0 && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            Selected Images ({files.length})
          </Typography>
          <Grid container spacing={2}>
            {files.map((file) => (
              <Grid item xs={6} sm={4} md={3} key={file.name}>
                <Paper
                  elevation={3}
                  sx={{
                    position: 'relative',
                    borderRadius: 3,
                    overflow: 'hidden',
                    '&:hover .delete-btn': { opacity: 1 },
                  }}
                >
                  <img
                    src={file.preview}
                    alt={file.name}
                    style={{
                      width: '100%',
                      height: 160,
                      objectFit: 'cover',
                    }}
                    onLoad={() => URL.revokeObjectURL(file.preview)}
                  />
                  <IconButton
                    className="delete-btn"
                    onClick={() => removeFile(file)}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      bgcolor: 'rgba(0,0,0,0.6)',
                      color: 'white',
                      opacity: 0,
                      transition: 'opacity 0.3s',
                      '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                  <Typography
                    variant="caption"
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      bgcolor: 'rgba(0,0,0,0.6)',
                      color: 'white',
                      p: 1,
                      textAlign: 'center',
                      fontWeight: 500,
                    }}
                  >
                    {file.name}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Progress */}
      {uploading && (
        <Box sx={{ mt: 4 }}>
          <LinearProgress
            variant="determinate"
            value={progress}
            color={isTree ? 'success' : 'primary'}
            sx={{
              height: 12,
              borderRadius: 6,
              bgcolor: 'grey.200',
            }}
          />
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
            Uploading... {progress}%
          </Typography>
        </Box>
      )}

      {/* Feedback */}
      {error && (
        <Alert severity="error" sx={{ mt: 3, borderRadius: 3 }}>
          {error}
        </Alert>
      )}

      {/* Success Alert - Now uses result correctly */}
      {result && (
        <Alert
          severity="success"
          sx={{
            mt: 3,
            borderRadius: 3,
            bgcolor: isTree ? 'success.50' : 'primary.50',
            border: `2px solid ${isTree ? '#4caf50' : '#1976d2'}`,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Upload Successful!
          </Typography>
          <Typography>
            Detected <strong>{(result.totalCount || 0).toLocaleString()} {type === 'tree' ? 'trees' : 'birds'}</strong>{' '}
            across {result.imageCount || files.length} images on{' '}
            {result.date ? new Date(result.date).toLocaleDateString() : 'today'}.
          </Typography>
        </Alert>
      )}

      {/* Upload Button */}
      <Button
        variant="contained"
        size="large"
        onClick={handleUpload}
        disabled={uploading || files.length === 0}
        fullWidth
        sx={{
          mt: 4,
          py: 2,
          fontSize: '1.1rem',
          fontWeight: 700,
          borderRadius: 3,
          textTransform: 'none',
          bgcolor: isTree ? 'success.main' : 'primary.main',
          '&:hover': {
            bgcolor: isTree ? 'success.dark' : 'primary.dark',
            transform: 'translateY(-2px)',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          },
          '&:disabled': {
            bgcolor: 'grey.300',
          },
        }}
      >
        {uploading ? 'Processing Images...' : 'Upload & Count'}
      </Button>
    </Paper>
  );
};

export default UploadForm;