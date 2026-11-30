import { Route } from 'react-router-dom';
import BranchLocations from '../pages/public/BranchLocations';
import Login from '../pages/public/Login';
import ActivateAccount from '../pages/public/ActivateAccount';
import NotFound from '../pages/public/NotFound';

export const publicRoutes = (
  <>
    <Route path="/" element={<BranchLocations />} />
    <Route path="/lokasi" element={<BranchLocations />} />
    <Route path="/login" element={<Login />} />
    <Route path="/aktivasi/:token" element={<ActivateAccount />} />
    <Route path="*" element={<NotFound />} />
  </>
);