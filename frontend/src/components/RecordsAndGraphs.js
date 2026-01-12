// src/components/RecordsAndGraphs.js
import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Chip,
  Avatar,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Skeleton,
  Alert,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
} from 'recharts';
import DeleteIcon from '@mui/icons-material/Delete';
import { AuthContext } from '../contexts/AuthContext';
import api from '../services/api';
import Swal from 'sweetalert2';

const RecordsAndGraphs = ({ biodiversityId, regionId }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user } = useContext(AuthContext);

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState('tree');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  useEffect(() => {
    fetchRecords();
  }, [biodiversityId, regionId]);

  const fetchRecords = async () => {
    if (!biodiversityId) return;

    setLoading(true);
    setError(null);
    try {
      const endpoint = regionId
        ? `/regions/upload-records/${regionId}`
        : `/biodiversities/${biodiversityId}`;

      const res = await api.get(endpoint);
      const fetched = regionId ? res.data : res.data.uploadRecords || [];

      setRecords(fetched.sort((a, b) => new Date(b.date) - new Date(a.date)));
    } catch (err) {
      console.error('Failed to load records:', err);
      setError('Could not load records. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (record) => {
    setRecordToDelete(record);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
  if (!recordToDelete?._id) return;

  try {
    await api.delete(`/uploads/${recordToDelete._id}`);

    // Remove from state
    setRecords((prev) => prev.filter((r) => r._id !== recordToDelete._id));

    // Close dialog
    setDeleteDialogOpen(false);
    setRecordToDelete(null);

    // Show success toast
    Swal.fire({
      icon: 'success',
      title: 'Deleted!',
      text: 'The record has been permanently deleted.',
      toast: true,                    // small floating notification
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,                    // auto-dismiss after 3 seconds
      timerProgressBar: true,
      background: '#e8f5e9',          // light green for nature theme
      iconColor: '#2e7d32',
    });
  } catch (err) {
    console.error('Delete failed:', err);

    // Optional: Show error alert
    Swal.fire({
      icon: 'error',
      title: 'Delete Failed',
      text: err.response?.data?.message || 'Could not delete the record. Please try again.',
      confirmButtonColor: '#d32f2f',
    });
  }
};

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const getDateKey = (dateStr) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const printError = () => {
    Swal.fire({
      icon: 'error',
      title: 'Not Allowed',
      text: 'You can only delete records that you uploaded.',
      confirmButtonColor: '#d33',
      confirmButtonText: 'OK',
    });
  };

  const getChartData = () => {
    const filtered = records.filter((r) => r.type === tabValue);
    const map = filtered.reduce((acc, r) => {
      const key = getDateKey(r.date);
      acc[key] = acc[key] || { date: formatDate(r.date), count: 0 };
      acc[key].count += r.totalCount;
      return acc;
    }, {});
    return Object.values(map).sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const chartData = getChartData();
  const hasData = chartData.length > 0;
  const isTree = tabValue === 'tree';
  const primaryColor = isTree ? '#2e7d32' : '#1976d2';
  const lightColor = isTree ? '#4caf50' : '#42a5f5';
  const showRegionColumn = !regionId;

  const canDelete = (record) =>{
    if(user.role==='admin') return true;
    return user && record.uploadedBy?._id === user.id;
  }

  return (
    <Box sx={{ py: { xs: 2, md: 4 } }}>
      {/* Header */}
      <Typography variant="h5" fontWeight={700} color="success.dark" gutterBottom>
        Historical Records
      </Typography>

      <Paper elevation={4} sx={{ borderRadius: 3, overflow: 'hidden', mb: 6 }}>
        <TableContainer sx={{ maxHeight: 520 }}>
          <Table stickyHeader size={isMobile ? 'small' : 'medium'}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Date</TableCell>
                {showRegionColumn && (
                  <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Region</TableCell>
                )}
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Type</TableCell>
                <TableCell align="center" sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>
                  Total Count
                </TableCell>
                <TableCell align="center" sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>
                  Images
                </TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>Uploaded By</TableCell>
                <TableCell align="center" sx={{ bgcolor: 'grey.100', fontWeight: 700 }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={showRegionColumn ? 7 : 6}>
                      <Skeleton variant="rectangular" height={52} />
                    </TableCell>
                  </TableRow>
                ))
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={showRegionColumn ? 7 : 6}>
                    <Alert severity="error" sx={{ m: 2 }}>
                      {error}
                    </Alert>
                  </TableCell>
                </TableRow>
              ) : records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={showRegionColumn ? 7 : 6} align="center" sx={{ py: 10 }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No records found
                    </Typography>
                    <Typography color="text.secondary">
                      Upload images to begin tracking biodiversity.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                records.map((record) => (
                  <TableRow
                    key={record._id}
                    hover
                    sx={{ '&:nth-of-type(odd)': { bgcolor: 'grey.50' } }}
                  >
                    <TableCell sx={{ fontWeight: 500 }}>{formatDate(record.date)}</TableCell>

                    {showRegionColumn && (
                      <TableCell>
                        <Chip
                          label={record.region?.name || 'Unknown'}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                    )}

                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Typography sx={{ fontSize: '1.8rem' }}>
                          {record.type === 'tree' ? '🌳' : '🦜'}
                        </Typography>
                        <Typography fontWeight={600}>
                          {record.type === 'tree' ? 'Trees' : 'Birds'}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell align="center">
                      <Typography
                        variant="h4"
                        fontWeight={800}
                        color={record.type === 'tree' ? 'success.dark' : 'primary.dark'}
                        sx={{ fontSize: { xs: '1.8rem', sm: '2.4rem' } }}
                      >
                        {record.totalCount.toLocaleString()}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        label={`${record.imageCount} images`}
                        variant="outlined"
                        size={isMobile ? 'small' : 'medium'}
                        sx={{ fontWeight: 600, borderWidth: 2 }}
                      />
                    </TableCell>

                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Avatar
                          sx={{
                            width: isMobile ? 32 : 40,
                            height: isMobile ? 32 : 40,
                            bgcolor: record.type === 'tree' ? 'success.main' : 'primary.main',
                          }}
                        >
                          {record.uploadedBy?.name?.[0]?.toUpperCase() || '?'}
                        </Avatar>
                        <Typography fontWeight={600}>
                          {record.uploadedBy?.name || 'Unknown'}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell align="center">
                      <IconButton
                        color={canDelete(record) ? "error" : "default"}
                        size={isMobile ? "small" : "medium"}
                        onClick={
                          canDelete(record)
                            ? () => handleDeleteClick(record)
                            : () => printError()
                        }
                        // disabled={!canDelete(record)}
                        aria-label="delete record"
                        sx={{
                          '&:hover': {
                            bgcolor: canDelete(record) ? 'error.lighter' : 'transparent',
                          },
                          opacity: canDelete(record) ? 1 : 0.6,
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
</TableCell>
                  
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Population Trends */}
      <Typography variant="h5" fontWeight={700} color="success.dark" gutterBottom sx={{ mb: 3 }}>
        Population Trends Over Time
      </Typography>

      <Paper elevation={4} sx={{ borderRadius: 3, p: { xs: 2, md: 4 } }}>
        <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} centered sx={{ mb: 4 }}>
          <Tab label="🌳 Trees" value="tree" />
          <Tab label="🦜 Birds" value="bird" />
        </Tabs>

        {!hasData ? (
          <Box sx={{ py: 12, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No {isTree ? 'tree' : 'bird'} data available yet
            </Typography>
            <Typography color="text.secondary">
              Upload images to start seeing population trends.
            </Typography>
          </Box>
        ) : (
          <ResponsiveContainer width="100%" height={420}>
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={lightColor} stopOpacity={0.8} />
                  <stop offset="95%" stopColor={lightColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={70} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: 'none',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                }}
              />
              <Legend wrapperStyle={{ paddingTop: 16 }} />
              {/* <Area type="monotone" dataKey="count" fill="url(#colorGradient)" fillOpacity={0.6} /> */}
              <Line
                type="monotone"
                dataKey="count"
                stroke={primaryColor}
                strokeWidth={3}
                dot={{ r: 5, fill: primaryColor }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Paper>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to permanently delete this{' '}
            <strong>{recordToDelete?.type === 'tree' ? 'tree' : 'bird'}</strong> record from{' '}
            <strong>{recordToDelete && formatDate(recordToDelete.date)}</strong>?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            This action cannot be undone. All associated images will also be removed.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disableElevation
          >
            Delete Permanently
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RecordsAndGraphs;