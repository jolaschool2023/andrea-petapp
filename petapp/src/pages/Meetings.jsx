import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, MapPin, Plus, Trash2, Check, X, Navigation, PawPrint, Clock } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { usePet } from '../context/PetContext';
import { api } from '../utils/api';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const emptyForm = () => ({
  myPetId: '', otherPetId: '', dateTime: '', place: '', lat: '', lng: '', notes: '',
});

export default function Meetings() {
  const { state, addMeeting, updateMeeting, removeMeeting } = usePet();
  const [searchParams] = useSearchParams();
  const [profiles, setProfiles] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    api('/profiles').then(data => setProfiles(data)).catch(() => setProfiles([]));
  }, []);

  const otherPetIdFromUrl = searchParams.get('other');
  useEffect(() => {
    if (otherPetIdFromUrl) {
      setForm(f => ({ ...f, otherPetId: otherPetIdFromUrl }));
    }
  }, [otherPetIdFromUrl]);

  const others = profiles.filter(p => !state.pets.some(m => m.id === p.id));

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización.');
      return;
    }
    setError('');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }));
        setLocating(false);
      },
      () => {
        setError('No se pudo obtener tu ubicación. Puedes escribir las coordenadas manualmente.');
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.myPetId || !form.otherPetId || !form.dateTime || !form.place.trim()) {
      setError('Completa tu mascota, la otra mascota, la fecha y el lugar.');
      return;
    }
    setSaving(true);
    try {
      await addMeeting({
        myPetId: form.myPetId,
        otherPetId: form.otherPetId,
        otherOwnerId: profiles.find(p => p.id === form.otherPetId)?.ownerId,
        dateTime: form.dateTime,
        place: form.place.trim(),
        lat: form.lat ? Number(form.lat) : null,
        lng: form.lng ? Number(form.lng) : null,
        notes: form.notes.trim(),
      });
      setForm(emptyForm());
    } catch (err) {
      setError(err.message || 'No se pudo agendar el encuentro');
    } finally {
      setSaving(false);
    }
  };

  const fmt = (value) => {
    if (!value) return '';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? value : d.toLocaleString('es-BO', {
      weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
    });
  };

  const statusStyle = (s) => s === 'confirmado'
    ? 'bg-green-100 text-green-700'
    : s === 'cancelado'
      ? 'bg-red-100 text-red-700'
      : 'bg-amber-100 text-amber-700';

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <CalendarDays className="w-7 h-7 text-orange-500" /> Encuentros de mascotas
        </h1>
        <p className="text-sm text-gray-500 mt-1">Agenda un paseo o juego entre tu mascota y otra de la comunidad.</p>
      </div>

      <form onSubmit={submit} className="bg-white rounded-2xl shadow-sm p-6 space-y-4 border border-orange-200">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Plus className="w-5 h-5 text-orange-500" /> Nuevo encuentro
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mi mascota *</label>
            <select value={form.myPetId} onChange={e => setForm({ ...form, myPetId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none">
              <option value="">Selecciona una mascota</option>
              {state.pets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Otra mascota *</label>
            <select value={form.otherPetId} onChange={e => setForm({ ...form, otherPetId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none">
              <option value="">Selecciona una mascota</option>
              {others.map(p => <option key={p.id} value={p.id}>{p.name} · {p.owner}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha y hora *</label>
            <input type="datetime-local" value={form.dateTime} onChange={e => setForm({ ...form, dateTime: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lugar *</label>
            <input value={form.place} onChange={e => setForm({ ...form, place: e.target.value })}
              placeholder="Ej. Parque Canino Central"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación (opcional)</label>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={useMyLocation} disabled={locating}
                className="bg-orange-50 text-orange-700 px-3 py-2 rounded-lg hover:bg-orange-100 disabled:opacity-50 flex items-center gap-2 text-sm">
                <Navigation className="w-4 h-4" /> {locating ? 'Ubicando...' : 'Usar mi ubicación'}
              </button>
              <input value={form.lat} onChange={e => setForm({ ...form, lat: e.target.value })}
                placeholder="Latitud" className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-400" />
              <input value={form.lng} onChange={e => setForm({ ...form, lng: e.target.value })}
                placeholder="Longitud" className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-400" />
              {(form.lat || form.lng) && (
                <button type="button" onClick={() => setForm(f => ({ ...f, lat: '', lng: '' }))}
                  className="text-xs text-gray-500 hover:text-red-600">Limpiar</button>
              )}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2}
              placeholder="Ej. Llevar pelota y agua"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none resize-none" />
          </div>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}
        <div className="flex justify-end">
          <button type="submit" disabled={saving || state.pets.length === 0}
            className="bg-orange-500 text-white px-5 py-2 rounded-lg hover:bg-orange-600 disabled:bg-gray-300 flex items-center gap-2 text-sm">
            <CalendarDays className="w-4 h-4" /> {saving ? 'Agendando...' : 'Agendar encuentro'}
          </button>
        </div>
        {state.pets.length === 0 && (
          <p className="text-xs text-gray-500">Registra una mascota en la sección Salud para poder agendar.</p>
        )}
      </form>

      <div className="space-y-3">
        <h3 className="font-semibold text-gray-800">Mis encuentros ({state.meetings.length})</h3>
        {state.meetings.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-gray-100 text-gray-500">
            <PawPrint className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <p>Aún no tienes encuentros agendados.</p>
          </div>
        ) : state.meetings.map(m => (
          <div key={m.id} className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="bg-orange-100 text-orange-700 rounded-full p-2"><PawPrint className="w-5 h-5" /></span>
                <div>
                  <p className="font-semibold text-gray-800">{m.myPetName} <span className="text-gray-400">y</span> {m.otherPetName}</p>
                  <p className="text-xs text-gray-500">Invitado por {m.ownerName}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusStyle(m.status)}`}>{m.status}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
              <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-orange-500" /> {fmt(m.dateTime)}</p>
              <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-orange-500" /> {m.place}</p>
            </div>
            {m.notes && <p className="text-sm text-gray-500 italic">“{m.notes}”</p>}
            {m.lat && m.lng && (
              <div className="rounded-xl overflow-hidden border border-gray-100 h-40">
                <MapContainer center={[Number(m.lat), Number(m.lng)]} zoom={14} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                  <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[Number(m.lat), Number(m.lng)]}>
                    <Popup>{m.place}</Popup>
                  </Marker>
                </MapContainer>
              </div>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {m.status !== 'confirmado' && (
                <button onClick={() => updateMeeting(m.id, { status: 'confirmado' })}
                  className="bg-green-50 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-100 flex items-center gap-1 text-sm">
                  <Check className="w-4 h-4" /> Confirmar
                </button>
              )}
              {m.status !== 'cancelado' && (
                <button onClick={() => updateMeeting(m.id, { status: 'cancelado' })}
                  className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-200 flex items-center gap-1 text-sm">
                  <X className="w-4 h-4" /> Cancelar
                </button>
              )}
              {m.ownerId === state.currentUser?.id && (
                <button onClick={() => removeMeeting(m.id)}
                  className="ml-auto text-red-500 hover:text-red-700 px-2 py-1.5 flex items-center gap-1 text-sm">
                  <Trash2 className="w-4 h-4" /> Eliminar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
