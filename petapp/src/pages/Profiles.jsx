import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, MapPin, PawPrint, CalendarDays, Navigation } from 'lucide-react';
import { usePet } from '../context/PetContext';
import { api } from '../utils/api';

export default function Profiles() {
  const { state } = usePet();
  const [profiles, setProfiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api('/profiles').then(data => {
      const mineIds = new Set(state.pets.map(p => p.id));
      setProfiles(data.map(p => ({ ...p, isMine: mineIds.has(p.id) })));
    }).catch(() => setProfiles([]));
  }, [state.pets]);

  const filtered = filter
    ? profiles.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()) || p.breed.toLowerCase().includes(filter.toLowerCase()))
    : profiles;

  const gpsLink = (gps) => gps && `https://www.google.com/maps?q=${gps.lat},${gps.lng}`;

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Perfiles de mascotas</h1>
        <input
          type="text"
          placeholder="Buscar por nombre o raza..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none w-full sm:w-64"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(pet => (
          <button
            key={pet.id}
            onClick={() => setSelected(pet)}
            className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition text-left"
          >
            <img src={pet.avatar} alt={pet.name} className="w-full h-48 object-cover" />
            <div className="p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-800 text-lg">{pet.name}</h3>
                <div className="flex items-center gap-1">
                  {pet.gpsEnabled && pet.gps && <span title="Con GPS"><Navigation className="w-4 h-4 text-green-500" /></span>}
                  {pet.isMine && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">Mía</span>}
                </div>
              </div>
              <p className="text-sm text-gray-500">{pet.breed} · {pet.age} años</p>
              <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> {pet.location}</p>
              <p className="text-sm text-gray-600 mt-2 line-clamp-2">{pet.bio}</p>
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <PawPrint className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No se encontraron mascotas.</p>
        </div>
      )}

      {/* Modal detalle */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <img src={selected.avatar} alt={selected.name} className="w-full h-56 object-cover rounded-t-2xl" />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{selected.name}</h2>
                  <p className="text-gray-500">{selected.breed} · {selected.species}</p>
                </div>
                {!selected.isMine && (
                  <Link to={`/encuentros?other=${selected.id}`} onClick={() => setSelected(null)}
                    className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 flex items-center gap-2 text-sm">
                    <CalendarDays className="w-4 h-4" /> Agendar encuentro
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div className="bg-orange-50 rounded-lg p-2">
                  <p className="text-xs text-gray-500">Edad</p>
                  <p className="font-semibold">{selected.age} años</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-2">
                  <p className="text-xs text-gray-500">Peso</p>
                  <p className="font-semibold">{selected.weight} kg</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-2">
                  <p className="text-xs text-gray-500">Sexo</p>
                  <p className="font-semibold">{selected.gender}</p>
                </div>
              </div>
              <p className="text-gray-700">{selected.bio}</p>
              <p className="text-sm text-gray-500">Dueño: {selected.owner}</p>

              {selected.gpsEnabled && selected.gps && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-3">
                  <p className="text-sm font-medium text-green-800 flex items-center gap-2">
                    <Navigation className="w-4 h-4" /> Ubicación GPS activa
                  </p>
                  <p className="text-xs text-green-700 mt-1">
                    {Number(selected.gps.lat).toFixed(5)}, {Number(selected.gps.lng).toFixed(5)}
                    {selected.gpsDevice ? ` · Dispositivo: ${selected.gpsDevice}` : ''}
                  </p>
                  <a href={gpsLink(selected.gps)} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-sm text-green-800 underline">
                    <MapPin className="w-4 h-4" /> Ver en el mapa
                  </a>
                </div>
              )}
              {!selected.gps && selected.gpsEnabled && (
                <p className="text-xs text-gray-500">GPS habilitado, pero sin ubicación registrada aún.</p>
              )}

              {selected.photos && selected.photos.length > 1 && (
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Fotos</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selected.photos.map((ph, i) => (
                      <img key={i} src={ph} alt="" className="rounded-lg object-cover h-32 w-full" />
                    ))}
                  </div>
                </div>
              )}
              <button onClick={() => setSelected(null)} className="w-full text-gray-500 py-2 text-sm">Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
