import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PetProvider, usePet } from './context/PetContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Home from './pages/Home';
import Publish from './pages/Publish';
import Health from './pages/Health';
import Nearby from './pages/Nearby';
import Profiles from './pages/Profiles';
import Guide from './pages/Guide';
import Assistant from './pages/Assistant';
import Meetings from './pages/Meetings';

function Guard({ children }) {
  const { state, loading } = usePet();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full" />
      </div>
    );
  }
  if (!state.currentUser) return <Navigate to="/login" replace />;
  return children;
}

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">{children}</main>
    </>
  );
}

export default function App() {
  return (
    <PetProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Guard><Layout><Home /></Layout></Guard>} />
          <Route path="/publicar" element={<Guard><Layout><Publish /></Layout></Guard>} />
          <Route path="/salud" element={<Guard><Layout><Health /></Layout></Guard>} />
          <Route path="/cerca" element={<Guard><Layout><Nearby /></Layout></Guard>} />
          <Route path="/perfiles" element={<Guard><Layout><Profiles /></Layout></Guard>} />
          <Route path="/guia" element={<Guard><Layout><Guide /></Layout></Guard>} />
          <Route path="/asistente" element={<Guard><Layout><Assistant /></Layout></Guard>} />
          <Route path="/encuentros" element={<Guard><Layout><Meetings /></Layout></Guard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </PetProvider>
  );
}
