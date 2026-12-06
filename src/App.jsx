import { BrowserRouter, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { publicRoutes } from './routes/publicRoutes';
import { nasabahRoutes } from './routes/nasabahRoutes';
import { adminPusatRoutes } from './routes/adminPusatRoutes';
import { pengurusRoutes } from './routes/pengurusRoutes';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {nasabahRoutes}
          {adminPusatRoutes}
          {pengurusRoutes}
          {publicRoutes}
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}