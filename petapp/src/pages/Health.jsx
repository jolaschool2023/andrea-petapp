import { useState } from 'react';
import { Plus, Trash2, Syringe, Dog, Cat, Edit3, Save, Navigation, MapPin, X } from 'lucide-react';
import { usePet } from '../context/PetContext';
import { fileToDataUrl } from '../utils/storage';
import { RECOMMENDED_VACCINES } from '../data/healthInfo';

const speciesOptions = ['Perro', 'Gato', 'Conejo', 'Ave', 'Otro'];
const genderOptions = ['Macho', 'Hembra'];

export default function Health() {
  const { state, addPet, updatePet, removePet, addVaccine, removeVaccine, updateLocation } = usePet();
  const [tab, setTab] = useState('pets');
  const [showPetForm, setShowPetForm] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [locatingPet, setLocatingPet] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [gpsDialog, setGpsDialog] = useState(null);
  const [petForm, setPetForm] = useState({
    name: '', species: 'Perro', breed: '', age: '', gender: 'Macho', weight: '', bio: '', avatar: '',
    gpsDevice: '',
  });
  const [vaccineForm, setVaccineForm] = useState({ petId: state.pets[0]?.id || '', name: '', date: '', nextDate: '', notes: '' });
  const [selectedPet, setSelectedPet] = useState(state.pets[0]?.id || '');

  const resetPetForm = () => {
    setPetForm({ name: '', species: 'Perro', breed: '', age: '', gender: 'Macho', weight: '', bio: '', avatar: '', gpsDevice: '' });
    setEditingPet(null);
    setShowPetForm(false);
  };

  const submitPet = async (e) => {
    e.preventDefault();
    if (!petForm.name.trim()) return;
    const data = {
      ...petForm,
      age: Number(petForm.age) || 0,
      weight: Number(petForm.weight) || 0,
      avatar: petForm.avatar || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400',
      gpsDevice: petForm.gpsDevice.trim(),
    };
    if (editingPet) {
      await updatePet(editingPet, data);
    } else {
      await addPet(data);
    }
    resetPetForm();
  };

  const startEdit = (pet) => {
    setPetForm({
      name: pet.name, species: pet.species, breed: pet.breed, age: pet.age, gender: pet.gender,
      weight: pet.weight, bio: pet.bio || '', avatar: pet.avatar || '',
      gpsDevice: pet.gpsDevice || '',
    });
    setEditingPet(pet.id);
    setShowPetForm(true);
  };

  const submitVaccine = async (e) => {
    e.preventDefault();
    if (!vaccineForm.petId || !vaccineForm.name.trim() || !vaccineForm.date) return;
    await addVaccine(vaccineForm.petId, {
      name: vaccineForm.name.trim(),
      date: vaccineForm.date,
      nextDate: vaccineForm.nextDate,
      notes: vaccineForm.notes,
    });
    setVaccineForm({ ...vaccineForm, name: '', date: '', nextDate: '', notes: '' });
  };

  const handleLocate = (pet) => {
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Tu navegador no soporta geolocalización.');
      return;
    }
    setLocatingPet(pet.id);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await updateLocation(pet.id, pos.coords.latitude, pos.coords.longitude);
        } catch (e) {
          setLocationError('No se pudo guardar la ubicación.');
        } finally {
          setLocatingPet(null);
        }
      },
      () => {
        setLocationError('No se pudo obtener la ubicación. Revisa los permisos del navegador.');
        setLocatingPet(null);
      },
      { timeout: 8000 }
    );
  };

  const confirmGps = async () => {
    if (!gpsDialog) return;
    const { pet, action } = gpsDialog;
    setGpsDialog(null);
    setLocationError('');

    if (action === 'disable') {
      try {
        await updatePet(pet.id, { gpsEnabled: false, gps: null });
      } catch (e) {
        setLocationError('No se pudo deshabilitar la ubicación.');
      }
      return;
    }

    try {
      await updatePet(pet.id, { gpsEnabled: true });
    } catch (e) {
      setLocationError('No se pudo habilitar la ubicación.');
      return;
    }

    if (!navigator.geolocation) {
      setLocationError('Ubicación habilitada, pero tu navegador no soporta geolocalización.');
      return;
    }
    setLocatingPet(pet.id);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await updateLocation(pet.id, pos.coords.latitude, pos.coords.longitude);
        } catch (e) {
          setLocationError('No se pudo guardar la ubicación.');
        } finally {
          setLocatingPet(null);
        }
      },
      () => {
        setLocationError('Ubicación habilitada, pero el navegador no dio permiso. Puedes intentarlo de nuevo.');
        setLocatingPet(null);
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Salud y datos de mascotas</h1>

      <div className="flex gap-2 border-b border-gray-200">
        {['pets', 'vaccines', 'recommended'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
              tab === t ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'pets' ? 'Mis mascotas' : t === 'vaccines' ? 'Vacunación' : 'Vacunas recomendadas'}
          </button>
        ))}
      </div>

      {tab === 'pets' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => { resetPetForm(); setShowPetForm(true); }}
              className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" /> Nueva mascota
            </button>
          </div>

          {showPetForm && (
            <form onSubmit={submitPet} className="bg-white rounded-2xl shadow-sm p-6 space-y-4 border border-orange-200">
              <h3 className="font-semibold text-gray-800">{editingPet ? 'Editar mascota' : 'Nueva mascota'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                  <input value={petForm.name} onChange={e => setPetForm({ ...petForm, name: e.target.value })} required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Especie</label>
                  <select value={petForm.species} onChange={e => setPetForm({ ...petForm, species: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none">
                    {speciesOptions.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Raza</label>
                  <input value={petForm.breed} onChange={e => setPetForm({ ...petForm, breed: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Edad (años)</label>
                  <input type="number" value={petForm.age} onChange={e => setPetForm({ ...petForm, age: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sexo</label>
                  <select value={petForm.gender} onChange={e => setPetForm({ ...petForm, gender: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none">
                    {genderOptions.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Peso (kg)</label>
                  <input type="number" value={petForm.weight} onChange={e => setPetForm({ ...petForm, weight: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Foto</label>
                  <div className="flex items-center gap-3">
                    {petForm.avatar && (
                      <img src={petForm.avatar} alt="preview" className="w-16 h-16 rounded-full object-cover border" />
                    )}
                    <div className="flex-1 space-y-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await fileToDataUrl(f);
                          setPetForm(prev => ({ ...prev, avatar: url }));
                        }}
                        className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                      />
                      <input
                        value={petForm.avatar.startsWith('data:') ? '' : petForm.avatar}
                        onChange={e => setPetForm({ ...petForm, avatar: e.target.value })}
                        placeholder="o pega una URL de imagen"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none text-sm"
                      />
                    </div>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                  <textarea value={petForm.bio} onChange={e => setPetForm({ ...petForm, bio: e.target.value })} rows={2}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none resize-none" />
                </div>
                <div className="md:col-span-2 bg-green-50 border border-green-200 rounded-xl p-3 space-y-2">
                  <label className="block text-sm font-medium text-green-800 flex items-center gap-2">
                    <Navigation className="w-4 h-4" /> Dispositivo GPS (opcional)
                  </label>
                  <input value={petForm.gpsDevice} onChange={e => setPetForm({ ...petForm, gpsDevice: e.target.value })}
                    placeholder="Dispositivo / collareta GPS (ej. Tractive, Jiobit)"
                    className="w-full px-4 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-400 outline-none text-sm" />
                  <p className="text-xs text-green-700">
                    Después de guardar, puedes habilitar o deshabilitar la ubicación cuando quieras desde la tarjeta de la mascota.
                  </p>
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={resetPetForm} className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100">Cancelar</button>
                <button type="submit" className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 flex items-center gap-2">
                  <Save className="w-4 h-4" /> Guardar
                </button>
              </div>
            </form>
          )}

          {locationError && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{locationError}</p>}

          {state.pets.length === 0 && !showPetForm && (
            <div className="text-center py-12 text-gray-500">
              <Dog className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No tienes mascotas registradas.</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.pets.map(pet => (
              <div key={pet.id} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
                <img src={pet.avatar} alt={pet.name} className="w-full h-40 object-cover" />
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{pet.name}</h3>
                      <p className="text-sm text-gray-500">{pet.breed} · {pet.species}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => startEdit(pet)} className="p-2 text-gray-400 hover:text-orange-600"><Edit3 className="w-4 h-4" /></button>
                      <button onClick={() => removePet(pet.id)} className="p-2 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-3 text-center text-sm">
                    <div className="bg-orange-50 rounded-lg p-2">
                      <p className="text-xs text-gray-500">Edad</p>
                      <p className="font-semibold text-gray-700">{pet.age} años</p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-2">
                      <p className="text-xs text-gray-500">Peso</p>
                      <p className="font-semibold text-gray-700">{pet.weight} kg</p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-2">
                      <p className="text-xs text-gray-500">Sexo</p>
                      <p className="font-semibold text-gray-700">{pet.gender}</p>
                    </div>
                  </div>
                  {pet.bio && <p className="text-sm text-gray-600 mt-3">{pet.bio}</p>}
                  <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${pet.gpsEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {pet.gpsEnabled ? 'GPS activo' : 'GPS desactivado'}
                      </span>
                      {pet.gpsEnabled ? (
                        <button onClick={() => setGpsDialog({ pet, action: 'disable' })}
                          className="text-xs text-gray-500 hover:text-red-600 flex items-center gap-1">
                          <X className="w-3 h-3" /> Deshabilitar
                        </button>
                      ) : (
                        <button onClick={() => setGpsDialog({ pet, action: 'enable' })}
                          className="text-xs text-green-700 hover:text-green-900 flex items-center gap-1">
                          <Navigation className="w-3 h-3" /> Habilitar ubicación
                        </button>
                      )}
                    </div>
                    {pet.gpsEnabled && pet.gps && (
                      <p className="text-xs text-green-700 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {Number(pet.gps.lat).toFixed(5)}, {Number(pet.gps.lng).toFixed(5)}
                        <span className="text-gray-400">· {new Date(pet.gps.updatedAt).toLocaleString('es-BO')}</span>
                      </p>
                    )}
                    {pet.gpsEnabled && !pet.gps && (
                      <p className="text-xs text-gray-400">Habilitada, sin ubicación guardada aún.</p>
                    )}
                    {pet.gpsDevice && <p className="text-xs text-gray-500">Dispositivo: {pet.gpsDevice}</p>}
                    {pet.gpsEnabled && (
                      <button onClick={() => handleLocate(pet)} disabled={locatingPet === pet.id}
                        className="bg-green-50 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-100 disabled:opacity-50 flex items-center gap-2 text-xs">
                        <Navigation className="w-4 h-4" /> {locatingPet === pet.id ? 'Ubicando...' : 'Actualizar ubicación'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'vaccines' && (
        <div className="space-y-4">
          <form onSubmit={submitVaccine} className="bg-white rounded-2xl shadow-sm p-6 space-y-4 border border-gray-100">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2"><Syringe className="w-5 h-5 text-orange-500" /> Registrar vacuna</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mascota</label>
                <select value={vaccineForm.petId} onChange={e => setVaccineForm({ ...vaccineForm, petId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none">
                  {state.pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la vacuna *</label>
                <input value={vaccineForm.name} onChange={e => setVaccineForm({ ...vaccineForm, name: e.target.value })} required
                  placeholder="Ej. Rabia, Parvovirus..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de aplicación *</label>
                <input type="date" value={vaccineForm.date} onChange={e => setVaccineForm({ ...vaccineForm, date: e.target.value })} required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Próximo refuerzo</label>
                <input type="date" value={vaccineForm.nextDate} onChange={e => setVaccineForm({ ...vaccineForm, nextDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
                <input value={vaccineForm.notes} onChange={e => setVaccineForm({ ...vaccineForm, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none" />
              </div>
            </div>
            <button type="submit" disabled={state.pets.length === 0}
              className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 disabled:bg-gray-300 flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Agregar vacuna
            </button>
          </form>

          {/* Filter by pet */}
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setSelectedPet('all')}
              className={`px-3 py-1.5 rounded-full text-sm ${selectedPet === 'all' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
              Todas
            </button>
            {state.pets.map(p => (
              <button key={p.id} onClick={() => setSelectedPet(p.id)}
                className={`px-3 py-1.5 rounded-full text-sm ${selectedPet === p.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                {p.name}
              </button>
            ))}
          </div>

          {state.pets.length === 0 && (
            <div className="text-center py-8 text-gray-500">Registra primero una mascota.</div>
          )}

          {Object.entries(state.vaccines)
            .filter(([petId]) => selectedPet === 'all' || selectedPet === petId)
            .map(([petId, vacs]) => {
              const pet = state.pets.find(p => p.id === petId);
              if (!pet) return null;
              return (
                <div key={petId} className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <img src={pet.avatar} className="w-8 h-8 rounded-full object-cover" alt={pet.name} />
                    {pet.name}
                  </h4>
                  {vacs.length === 0 ? (
                    <p className="text-sm text-gray-400">Sin vacunas registradas.</p>
                  ) : (
                    <ul className="space-y-2">
                      {vacs.map(v => (
                        <li key={v.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                          <div>
                            <p className="font-medium text-gray-700">{v.name}</p>
                            <p className="text-xs text-gray-500">
                              Aplicada: {v.date}{v.nextDate ? ` · Próximo: ${v.nextDate}` : ''}{v.notes ? ` · ${v.notes}` : ''}
                            </p>
                          </div>
                          <button onClick={() => removeVaccine(petId, v.id)} className="text-gray-400 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
        </div>
      )}
      {tab === 'recommended' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-2">Vacunas recomendadas</h3>
            <p className="text-sm text-gray-500 mb-4">
              Compara las vacunas registradas de tu mascota con el esquema recomendado. Las marcadas en verde ya las tiene; las rojas faltan.
            </p>
            {state.pets.length === 0 ? (
              <p className="text-gray-500">Registra primero una mascota.</p>
            ) : (
              <>
                <div className="flex gap-2 flex-wrap mb-4">
                  {state.pets.map(p => (
                    <button key={p.id} onClick={() => setSelectedPet(p.id)}
                      className={`px-3 py-1.5 rounded-full text-sm ${selectedPet === p.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                      {p.name}
                    </button>
                  ))}
                </div>
                {(() => {
                  const pet = state.pets.find(p => p.id === selectedPet) || state.pets[0];
                  if (!pet) return null;
                  const recs = RECOMMENDED_VACCINES[pet.species] || [];
                  const registered = (state.vaccines[pet.id] || []).map(v => v.name.toLowerCase());
                  const hasVaccine = (recName) => registered.some(r => r.includes(recName.toLowerCase()));
                  const done = recs.filter(r => hasVaccine(r.name)).length;
                  return (
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <img src={pet.avatar} alt={pet.name} className="w-10 h-10 rounded-full object-cover" />
                        <div>
                          <p className="font-semibold text-gray-800">{pet.name} <span className="text-sm text-gray-500">({pet.species})</span></p>
                          <p className="text-sm text-gray-500">{done} de {recs.length} vacunas esenciales/comunes registradas</p>
                        </div>
                      </div>
                      {recs.length === 0 ? (
                        <p className="text-gray-500 text-sm">No hay recomendaciones para esta especie.</p>
                      ) : (
                        <ul className="space-y-2">
                          {recs.map(r => {
                            const ok = hasVaccine(r.name);
                            return (
                              <li key={r.name} className={`flex items-start gap-3 p-3 rounded-lg border ${ok ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                <span className="text-xl">{ok ? '✅' : '❌'}</span>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium text-gray-800">{r.name}</p>
                                    {r.essential && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">Esencial</span>}
                                  </div>
                                  <p className="text-sm text-gray-600">{r.description}</p>
                                  {!ok && <p className="text-xs text-red-600 mt-1">Falta registrar esta vacuna.</p>}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        </div>
      )}

      {gpsDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setGpsDialog(null)}>
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Navigation className="w-5 h-5 text-green-600" />
                {gpsDialog.action === 'enable' ? '¿Habilitar ubicación?' : '¿Deshabilitar ubicación?'}
              </h3>
              <button onClick={() => setGpsDialog(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600">
              {gpsDialog.action === 'enable'
                ? `¿Deseas habilitar la ubicación de ${gpsDialog.pet.name}? Se usará la ubicación de este dispositivo para mostrarla en los perfiles. Podrás deshabilitarla cuando quieras.`
                : `¿Deseas deshabilitar la ubicación de ${gpsDialog.pet.name}? Se borrará la ubicación guardada y dejará de mostrarse en los perfiles.`}
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setGpsDialog(null)}
                className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 text-sm">Cancelar</button>
              <button onClick={confirmGps}
                className={`px-4 py-2 rounded-lg text-white text-sm ${gpsDialog.action === 'enable' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600'}`}>
                {gpsDialog.action === 'enable' ? 'Sí, habilitar' : 'Sí, deshabilitar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
