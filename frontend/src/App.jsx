import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import AdminProviders from './pages/AdminProviders';
import AdminCustomers from './pages/AdminCustomers';
import AdminServices from './pages/AdminServices';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerBookService from './pages/CustomerBookService';
import ProviderDashboard from './pages/ProviderDashboard';
import ProviderBookings from './pages/ProviderBookings';

import ProviderReviews from './pages/ProviderReviews';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/login" />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route path="/admin" element={
              <PrivateRoute roles={['ADMIN']}>
                <AdminDashboard />
              </PrivateRoute>
            } />
            <Route path="/admin/providers" element={
              <PrivateRoute roles={['ADMIN']}>
                <AdminProviders />
              </PrivateRoute>
            } />
            <Route path="/admin/customers" element={
              <PrivateRoute roles={['ADMIN']}>
                <AdminCustomers />
              </PrivateRoute>
            } />
            <Route path="/admin/services" element={
              <PrivateRoute roles={['ADMIN']}>
                <AdminServices />
              </PrivateRoute>
            } />

            <Route path="/customer/book" element={<PrivateRoute roles={['CUSTOMER']}><CustomerBookService /></PrivateRoute>} />
            <Route path="/customer" element={
              <PrivateRoute roles={['CUSTOMER']}>
                <CustomerDashboard />
              </PrivateRoute>
            } />

            <Route path="/provider" element={
              <PrivateRoute roles={['SERVICE_PROVIDER']}>
                <ProviderDashboard />
              </PrivateRoute>
            } />
            <Route path="/provider/bookings" element={
              <PrivateRoute roles={['SERVICE_PROVIDER']}>
                <ProviderBookings />
              </PrivateRoute>
            } />
            <Route path="/provider/reviews" element={
              <PrivateRoute roles={['SERVICE_PROVIDER']}>
                <ProviderReviews />
              </PrivateRoute>
            } />

            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
