import { BrowserRouter, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { publicRoutes } from './routes/publicRoutes';
import { nasabahRoutes } from './routes/nasabahRoutes';

// Nantinya teman FE sebelah tinggal import adminRoutes & pengurusRoutes di sini
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {nasabahRoutes}
          {publicRoutes}
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}