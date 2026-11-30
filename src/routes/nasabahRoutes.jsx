import { Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import NasabahDashboard from '../pages/nasabah/NasabahDashboard';

export const nasabahRoutes = (
  <Route element={<ProtectedRoute allowedRoles={['nasabah']} />}>
    <Route path="/nasabah" element={<NasabahDashboard />} />
  </Route>
);