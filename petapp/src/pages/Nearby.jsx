import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Phone, Star, Filter } from 'lucide-react';
import { api } from '../utils/api';
import { PLACE_CATEGORIES } from '../data/mockPlaces';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function Nearby() {
  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización.');
      const lat = -17.3935, lng = -66.1570;
      setLocation({ lat, lng });
      (async () => {
        try {
          const data = await api(`/places?lat=${lat}&lng=${lng}`);
          setPlaces(data);
        } catch (e) { setPlaces([]); }
        setLoading(false);
      })();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation({ lat: latitude, lng: longitude });
        try {
          const data = await api(`/places?lat=${latitude}&lng=${longitude}`);
          setPlaces(data);
        } catch (e) {
          setPlaces([]);
        }
        setLoading(false);
      },
      async () => {
        setError('No se pudo obtener tu ubicación. Mostrando ubicación por defecto.');
        const lat = -17.3935, lng = -66.1570;
        setLocation({ lat, lng });
        try {
          const data = await api(`/places?lat=${lat}&lng=${lng}`);
          setPlaces(data);
        } catch (e) {
          setPlaces([]);
        }
        setLoading(false);
      },
      { timeout: 8000 }
    );
  }, []);

  const filtered = filter === 'all' ? places : places.filter(p => p.category === filter);

  const catInfo = (id) => PLACE_CATEGORIES.find(c => c.id === id);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center">
        <div className="animate-spin w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-500">Obteniendo tu ubicación...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-bold text-gray-800">Veterinarias y tiendas cercanas</h1>
      {error && <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-full text-sm flex items-center gap-1 ${filter === 'all' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
          <Filter className="w-3 h-3" /> Todos
        </button>
        {PLACE_CATEGORIES.map(c => (
          <button key={c.id} onClick={() => setFilter(c.id)}
            className={`px-3 py-1.5 rounded-full text-sm ${filter === c.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 h-[400px]">
          {location && (
            <MapContainer center={[location.lat, location.lng]} zoom={14} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[location.lat, location.lng]}>
                <Popup>Tu ubicación</Popup>
              </Marker>
              {filtered.map(p => (
                <Marker key={p.id} position={[p.lat, p.lng]}>
                  <Popup>
                    <strong>{p.name}</strong><br />
                    {catInfo(p.category)?.label}<br />
                    {p.address}<br />
                    {p.phone}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
        </div>

        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {filtered.map(p => {
            const c = catInfo(p.category);
            return (
              <div key={p.id} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800">{p.name}</h3>
                    <span className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${c?.color}`}>{c?.icon} {c?.label}</span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500 text-sm">
                    <Star className="w-4 h-4 fill-amber-400" /> {p.rating}
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-2 flex items-center gap-1"><MapPin className="w-3 h-3" /> {p.address} · {p.distance} m</p>
                <p className="text-sm text-gray-500 flex items-center gap-1"><Phone className="w-3 h-3" /> {p.phone}</p>
              </div>
            );
          })}
          {filtered.length === 0 && <p className="text-gray-500 text-center py-8">Sin resultados.</p>}
        </div>
      </div>
    </div>
  );
}
