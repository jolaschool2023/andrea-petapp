import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, PawPrint } from 'lucide-react';
import { usePet } from '../context/PetContext';

export default function Home() {
  const { state, toggleLike } = usePet();
  const [liked, setLiked] = useState({});

  const allPosts = [...state.posts].sort((a, b) => b.createdAt - a.createdAt);

  const handleLike = async (id) => {
    setLiked(prev => ({ ...prev, [id]: !prev[id] }));
    await toggleLike(id);
  };

  if (allPosts.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center">
        <PawPrint className="w-16 h-16 text-orange-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-700">Aún no hay publicaciones</h2>
        <p className="text-gray-500 mt-2">¡Sé el primero en publicar una foto o video de tu mascota!</p>
        <Link to="/publicar" className="inline-block mt-4 bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
          Publicar foto o video
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Feed</h1>
        <Link to="/publicar" className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 flex items-center gap-2 text-sm">
          <PawPrint className="w-4 h-4" /> Publicar
        </Link>
      </div>

      {allPosts.map(post => (
        <article key={post.id} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          <div className="flex items-center gap-3 p-4">
            <img src={post.avatar} alt={post.petName} className="w-10 h-10 rounded-full object-cover" />
            <div className="flex-1">
              <p className="font-semibold text-gray-800">{post.petName}</p>
              <p className="text-xs text-gray-500">por {post.owner}</p>
            </div>
          </div>
          {post.mediaType === 'video' || post.image?.startsWith('data:video/') ? (
            <video src={post.image} controls playsInline className="w-full max-h-96 bg-black" />
          ) : (
            <img src={post.image} alt={post.caption} className="w-full max-h-96 object-cover" />
          )}
          <div className="p-4">
            <div className="flex items-center gap-4 mb-2">
              <button onClick={() => handleLike(post.id)} className="flex items-center gap-1 text-gray-600 hover:text-red-500 transition">
                <Heart className={`w-5 h-5 ${liked[post.id] ? 'fill-red-500 text-red-500' : ''}`} />
                <span className="text-sm">{post.likes + (liked[post.id] ? 1 : 0)}</span>
              </button>
              <button className="flex items-center gap-1 text-gray-600">
                <MessageCircle className="w-5 h-5" />
                <span className="text-sm">Comentar</span>
              </button>
            </div>
            <p className="text-gray-700 text-sm">
              <span className="font-semibold">{post.petName}</span> {post.caption}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              {new Date(post.createdAt).toLocaleString('es-ES')}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
