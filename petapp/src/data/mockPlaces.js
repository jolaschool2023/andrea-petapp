// src/data/mockPlaces.js
export const PLACE_CATEGORIES = [
  { id: 'vet', label: 'Veterinarias', icon: '🏥', color: 'bg-red-100 text-red-700' },
  { id: 'store', label: 'Tiendas de mascotas', icon: '🛍️', color: 'bg-blue-100 text-blue-700' },
  { id: 'grooming', label: 'Peluquerías', icon: '✂️', color: 'bg-purple-100 text-purple-700' },
  { id: 'park', label: 'Parques para perros', icon: '🌳', color: 'bg-green-100 text-green-700' },
  { id: 'shelter', label: 'Refugios', icon: '🏠', color: 'bg-amber-100 text-amber-700' },
];

// Genera lugares cercanos alrededor de una ubicación base
export function generateNearbyPlaces(lat, lng) {
  const names = {
    vet: ['Veterinaria San Roque', 'Clínica VetCare Cochabamba', 'Hospital Veterinario PetLife', 'VetPlus Centro'],
    store: ['PetShop Amigos', 'Tienda Mascotas Felices', 'PetMarket Express', 'ZooTienda Cochabamba'],
    grooming: ['Peluquería Canina Estilo', 'Grooming Pet Spa', 'Belleza Animal'],
    park: ['Parque Canino Central', 'Zona de Mascotas Norte', 'Parque Dog Park'],
    shelter: ['Refugio Patitas', 'Hogar de Mascotas', 'Fundación Animal'],
  };
  const places = [];
  let id = 1;
  Object.keys(names).forEach(cat => {
    names[cat].forEach((name, i) => {
      const dLat = (Math.random() - 0.5) * 0.04;
      const dLng = (Math.random() - 0.5) * 0.04;
      const distance = Math.round((Math.abs(dLat) + Math.abs(dLng)) * 111000);
      places.push({
        id: `${cat}-${id++}`,
        category: cat,
        name,
        address: `Av. ${['Blanco Galindo', 'Heroínas', 'Aroma', 'Oquendo', 'Pando'][i % 5]} #${100 + i * 12}`,
        phone: `+591 4 ${Math.floor(400 + Math.random() * 99)} ${Math.floor(1000 + Math.random() * 8999)}`,
        rating: (3.5 + Math.random() * 1.5).toFixed(1),
        lat: lat + dLat,
        lng: lng + dLng,
        distance: Math.max(200, distance),
      });
    });
  });
  return places.sort((a, b) => a.distance - b.distance);
}
