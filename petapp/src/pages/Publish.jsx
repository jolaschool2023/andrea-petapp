import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Image as ImageIcon, Video, PawPrint } from 'lucide-react';
import { usePet } from '../context/PetContext';
import { fileToDataUrl } from '../utils/storage';

const MAX_SIZE = 25 * 1024 * 1024; // 25 MB

export default function Publish() {
  const { state, addPost } = usePet();
  const navigate = useNavigate();
  const [media, setMedia] = useState(null);
  const [mediaType, setMediaType] = useState('image');
  const [fileName, setFileName] = useState('');
  const [caption, setCaption] = useState('');
  const [petId, setPetId] = useState(state.pets[0]?.id || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (file.size > MAX_SIZE) {
      setError('El archivo es demasiado grande. El máximo es 25 MB.');
      e.target.value = '';
      return;
    }
    const type = file.type.startsWith('video/') ? 'video' : 'image';
    const url = await fileToDataUrl(file);
    setMedia(url);
    setMediaType(type);
    setFileName(file.name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!media) return;
    setSubmitting(true);
    const pet = state.pets.find(p => p.id === petId) || state.pets[0];
    try {
      await addPost({
        petId: pet?.id || 'me',
        petName: pet?.name || state.currentUser?.name || 'Mi mascota',
        owner: state.currentUser?.name || 'Yo',
        avatar: pet?.avatar || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=120',
        image: media,
        mediaType,
        fileName,
        caption,
        likes: 0,
      });
      navigate('/');
    } catch (err) {
      setError(err.message || 'No se pudo publicar. Prueba con un archivo más pequeño.');
      setSubmitting(false);
    }
  };

  if (state.pets.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center">
        <PawPrint className="w-16 h-16 text-orange-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-700">Primero registra tu mascota</h2>
        <p className="text-gray-500 mt-2">Necesitas tener una mascota para publicar fotos o videos.</p>
        <a href="/salud" className="inline-block mt-4 bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
          Ir a Salud / Mascotas
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Publicar foto o video</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 space-y-4 border border-gray-100">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mascota</label>
          <select
            value={petId}
            onChange={e => setPetId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none"
          >
            {state.pets.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.breed})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Foto o video</label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-orange-400 transition">
            {media ? (
              mediaType === 'video' ? (
                <video src={media} controls className="max-h-64 mx-auto rounded-lg bg-black" />
              ) : (
                <img src={media} alt="preview" className="max-h-64 mx-auto rounded-lg" />
              )
            ) : (
              <div className="flex flex-col items-center text-gray-400">
                <div className="flex gap-3 mb-2">
                  <ImageIcon className="w-12 h-12" />
                  <Video className="w-12 h-12" />
                </div>
                <p>Selecciona una imagen o un video</p>
              </div>
            )}
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleFile}
              className="mt-3 block mx-auto text-sm"
            />
            {fileName && <p className="text-xs text-gray-500 mt-2 truncate">{fileName}</p>}
          </div>
          <p className="text-xs text-gray-400 mt-1">Máximo 25 MB. Los videos se pueden reproducir en el feed.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
          <textarea
            value={caption}
            onChange={e => setCaption(e.target.value)}
            rows={3}
            placeholder="¿Qué está haciendo tu mascota?"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none resize-none"
          />
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}

        <button
          type="submit"
          disabled={!media || submitting}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white font-semibold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" /> {submitting ? 'Publicando...' : 'Publicar'}
        </button>
      </form>
    </div>
  );
}
