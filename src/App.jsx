import { BrowserRouter, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { publicRoutes } from './routes/publicRoutes';
import { nasabahRoutes } from './routes/nasabahRoutes';
import { adminPusatRoutes } from './routes/adminPusatRoutes';
import { pengurusRoutes } from './routes/pengurusRoutes';

// Nantinya teman FE sebelah tinggal import adminRoutes & pengurusRoutes di sini
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {nasabahRoutes}
          {publicRoutes}
          {adminPusatRoutes}
          {pengurusRoutes}
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}