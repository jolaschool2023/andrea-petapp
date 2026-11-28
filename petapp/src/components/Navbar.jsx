import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PawPrint, Home, Camera, Heart, MapPin, User, LogOut, Menu, X, BookOpen, Stethoscope, CalendarDays } from 'lucide-react';
import { usePet } from '../context/PetContext';
import { useState } from 'react';

const navItems = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/publicar', label: 'Publicar', icon: Camera },
  { to: '/salud', label: 'Salud', icon: Heart },
  { to: '/cerca', label: 'Cerca', icon: MapPin },
  { to: '/perfiles', label: 'Perfiles', icon: User },
  { to: '/guia', label: 'Guía', icon: BookOpen },
  { to: '/asistente', label: 'Asistente', icon: Stethoscope },
  { to: '/encuentros', label: 'Encuentros', icon: CalendarDays },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, logout } = usePet();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (location.pathname === '/login') return null;

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-40 border-b border-orange-100">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-orange-600">
            <PawPrint className="w-7 h-7" />
            <span>PetSocial</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    active ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {state.currentUser && (
              <span className="hidden sm:block text-sm text-gray-600">
                Hola, <span className="font-semibold text-orange-600">{state.currentUser.name}</span>
              </span>
            )}
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
              title="Cerrar sesión"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden pb-3 flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                    active ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
