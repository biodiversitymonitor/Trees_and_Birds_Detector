// src/App.js
import { Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BiodiversityDetailPage from './pages/BiodiversityDetailPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage'; // ← New import
import ProtectedRoute from './components/ProtectedRoute';
import RegionDetailPage from './pages/RegionDetailPage';

function App() {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/biodiversity/:id"
        element={
          <ProtectedRoute>
            <BiodiversityDetailPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route path="/region/:regionId" element={<RegionDetailPage />} />

      {/* 404 - Catch All Unknown Routes */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;