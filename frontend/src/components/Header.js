// src/components/Header.js
import React, { useContext, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Box,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import HomeIcon from '@mui/icons-material/Home';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const leafLogoSvg = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🌿</text></svg>";

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleNavigation = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  // Navigation items with icons – Home first
  const navItems = [
    { label: 'Home', path: '/', icon: <HomeIcon /> },
    ...(user?.role === 'admin' ? [{ label: 'Admin Panel', path: '/admin', icon: <AdminPanelSettingsIcon /> }] : []),
    { label: 'Profile', path: '/profile', icon: <PersonIcon /> },
    { label: 'Logout', path: null, action: logout, icon: <LogoutIcon /> },
  ];

  const drawer = (
    <Box sx={{ height: '100%', bgcolor: 'success.main', color: 'white', position: 'relative' }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" fontWeight={700} sx={{ ml: 1 }}>
          Biodiversity Monitor
        </Typography>
        <IconButton onClick={handleDrawerToggle} sx={{ color: 'white' }}>
          <CloseIcon fontSize="large" />
        </IconButton>
      </Box>

      <List sx={{ px: 2 }}>
        {navItems.map((item) => (
          <ListItem key={item.label} disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              onClick={() => (item.action ? item.action() : handleNavigation(item.path))}
              sx={{
                borderRadius: 2,
                py: 1.5,
                '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' },
                transition: 'all 0.3s',
              }}
            >
              <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                {item.icon}
              </Box>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontWeight: 600,
                  fontSize: '1.1rem',
                  textAlign: 'left',
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          background: 'linear-gradient(90deg, #1b5e20 0%, #2e7d32 50%, #4caf50 100%)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 64, md: 110 }, px: { xs: 2, sm: 4 } }}>
          {/* Logo + Title */}
          <Typography
            variant="h3"
            component="div"
            fontWeight={700}
            onClick={() => navigate('/')}
            sx={{
              flexGrow: 1,
              cursor: 'pointer',
              fontSize: { xs: '1.4rem', sm: '1.8rem', md: '2.2rem' },
              letterSpacing: { xs: '0.5px', md: '1px' },
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 0.8, md: 1.2 },
            }}
          >
            <img
              src={leafLogoSvg}
              alt="Leaf logo"
              style={{
                height: '1.4em',
                width: '1.4em',
                verticalAlign: 'middle',
              }}
            />
            Biodiversity Monitor
          </Typography>

          {/* Desktop Navigation */}
          {!isMobile ? (
            <Box sx={{ display: 'flex', gap: { xs: 1.5, md: 2 } }}>
              {navItems.map((item) => (
                <Button
                  key={item.label}
                  variant="outlined"
                  startIcon={item.icon}
                  onClick={() => (item.action ? item.action() : navigate(item.path))}
                  sx={{
                    color: 'white',
                    borderColor: 'white',
                    borderWidth: 2,
                    fontWeight: 600,
                    px: { xs: 2, md: 3 },
                    py: 1,
                    textTransform: 'none',
                    borderRadius: 3,
                    fontSize: { xs: '0.9rem', md: '1rem' },
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: 'white',
                      backgroundColor: 'rgba(255, 255, 255, 0.18)',
                      transform: 'translateY(-3px)',
                      boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          ) : (
            <IconButton
              color="inherit"
              aria-label="open menu"
              onClick={handleDrawerToggle}
              sx={{ p: 1.5 }}
            >
              <MenuIcon fontSize="large" />
            </IconButton>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: 280,
            boxSizing: 'border-box',
            bgcolor: 'success.main',
            boxShadow: '0 0 30px rgba(0,0,0,0.3)',
          },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Header;