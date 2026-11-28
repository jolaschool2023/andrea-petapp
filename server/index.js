import express from 'express';
import cors from 'cors';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'data', 'db.json');

const app = express();
app.use(cors());
app.use(express.json({ limit: '100mb' }));

// ---------- Data store ----------
function loadDb() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (!db.meetings) db.meetings = [];
      return db;
    }
  } catch (e) { console.error('loadDb', e); }
  return null;
}

function saveDb(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

function initDb() {
  let db = loadDb();
  if (db) return db;
  db = {
    users: [],
    tokens: {},
    pets: [],
    vaccines: {},
    posts: [],
    meetings: [],
  };
  // seed mock pets as a demo user? We'll add mock pets under a system user id 'system'
  const systemUserId = 'system';
  db.users.push({ id: systemUserId, name: 'PetSocial Demo', email: 'demo@petsocial.app', password: 'demo' });

  const mockPets = [
    { id: 'm1', owner: 'María G.', ownerId: systemUserId, name: 'Luna', species: 'Perro', breed: 'Golden Retriever', age: 3, gender: 'Hembra', weight: 28, bio: 'Me encanta correr en el parque y jugar con la pelota. ¡Busco amigos para jugar!', avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400', location: 'Centro' },
    { id: 'm2', owner: 'Carlos R.', ownerId: systemUserId, name: 'Rocky', species: 'Perro', breed: 'Bulldog Francés', age: 2, gender: 'Macho', weight: 12, bio: 'Pequeño pero con mucha energía. Amo los snacks y las siestas.', avatar: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400', location: 'Norte' },
    { id: 'm3', owner: 'Ana L.', ownerId: systemUserId, name: 'Mimi', species: 'Gato', breed: 'Siamés', age: 4, gender: 'Hembra', weight: 4, bio: 'Elegante y curiosa. Me gusta mirar por la ventana y dormir al sol.', avatar: 'https://images.unsplash.com/photo-1513360371669-448162704690?w=400', location: 'Sur' },
    { id: 'm4', owner: 'Diego P.', ownerId: systemUserId, name: 'Max', species: 'Perro', breed: 'Pastor Alemán', age: 5, gender: 'Macho', weight: 35, bio: 'Leal y protector. Me encanta hacer ejercicio y aprender trucos nuevos.', avatar: 'https://images.unsplash.com/photo-1568572933382-74d440642117?w=400', location: 'Este' },
    { id: 'm5', owner: 'Sofía M.', ownerId: systemUserId, name: 'Coco', species: 'Perro', breed: 'Poodle', age: 1, gender: 'Hembra', weight: 6, bio: 'Juguetona y tierna. ¡Me encanta conocer nuevos amigos peludos!', avatar: 'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?w=400', location: 'Oeste' },
  ];
  db.pets.push(...mockPets);

  const mockPosts = [
    { id: 'p1', petId: 'm1', petName: 'Luna', owner: 'María G.', avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=120', image: 'https://images.unsplash.com/photo-1591160690555-5debfba289f0?w=800', caption: 'Día perfecto en el parque 🌳🐾', likes: 12, ownerId: systemUserId, createdAt: Date.now() - 1000 * 60 * 60 * 2 },
    { id: 'p2', petId: 'm4', petName: 'Max', owner: 'Diego P.', avatar: 'https://images.unsplash.com/photo-1568572933382-74d440642117?w=120', image: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=800', caption: 'Entrenamiento de la mañana 💪🐕', likes: 8, ownerId: systemUserId, createdAt: Date.now() - 1000 * 60 * 60 * 5 },
    { id: 'p3', petId: 'm3', petName: 'Mimi', owner: 'Ana L.', avatar: 'https://images.unsplash.com/photo-1513360371669-448162704690?w=120', image: 'https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?w=800', caption: 'Siesta de la tarde 😴🐱', likes: 15, ownerId: systemUserId, createdAt: Date.now() - 1000 * 60 * 60 * 24 },
  ];
  db.posts.push(...mockPosts);

  saveDb(db);
  return db;
}

let db = initDb();

// ---------- Auth middleware ----------
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token || !db.tokens[token]) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  req.userId = db.tokens[token];
  req.user = db.users.find(u => u.id === req.userId);
  next();
}

// ---------- Auth routes ----------
app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'Faltan datos' });
  if (db.users.find(u => u.email === email)) return res.status(409).json({ error: 'El correo ya está registrado' });
  const user = { id: randomUUID(), name, email, password };
  db.users.push(user);
  const token = randomUUID();
  db.tokens[token] = user.id;
  saveDb(db);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });
  const token = randomUUID();
  db.tokens[token] = user.id;
  saveDb(db);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get('/api/me', auth, (req, res) => {
  res.json({ id: req.user.id, name: req.user.name, email: req.user.email });
});

// ---------- Pets ----------
app.get('/api/pets', auth, (req, res) => {
  const mine = db.pets.filter(p => p.ownerId === req.userId);
  res.json(mine);
});

app.post('/api/pets', auth, (req, res) => {
  const pet = { ...req.body, id: randomUUID(), ownerId: req.userId, owner: req.user.name, createdAt: Date.now() };
  db.pets.push(pet);
  db.vaccines[pet.id] = [];
  saveDb(db);
  res.json(pet);
});

app.put('/api/pets/:id', auth, (req, res) => {
  const idx = db.pets.findIndex(p => p.id === req.params.id && p.ownerId === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'No encontrada' });
  db.pets[idx] = { ...db.pets[idx], ...req.body };
  saveDb(db);
  res.json(db.pets[idx]);
});

app.delete('/api/pets/:id', auth, (req, res) => {
  const idx = db.pets.findIndex(p => p.id === req.params.id && p.ownerId === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'No encontrada' });
  db.pets.splice(idx, 1);
  delete db.vaccines[req.params.id];
  saveDb(db);
  res.json({ ok: true });
});

// ---------- Vaccines ----------
app.get('/api/pets/:id/vaccines', auth, (req, res) => {
  res.json(db.vaccines[req.params.id] || []);
});

app.post('/api/pets/:id/vaccines', auth, (req, res) => {
  if (!db.vaccines[req.params.id]) db.vaccines[req.params.id] = [];
  const v = { ...req.body, id: randomUUID() };
  db.vaccines[req.params.id].push(v);
  saveDb(db);
  res.json(v);
});

app.delete('/api/pets/:id/vaccines/:vid', auth, (req, res) => {
  if (!db.vaccines[req.params.id]) return res.json({ ok: true });
  db.vaccines[req.params.id] = db.vaccines[req.params.id].filter(v => v.id !== req.params.vid);
  saveDb(db);
  res.json({ ok: true });
});

// ---------- Posts ----------
app.get('/api/posts', (req, res) => {
  const posts = [...db.posts].sort((a, b) => b.createdAt - a.createdAt);
  res.json(posts);
});

app.post('/api/posts', auth, (req, res) => {
  const pet = db.pets.find(p => p.id === req.body.petId && p.ownerId === req.userId);
  const post = {
    id: randomUUID(),
    petId: req.body.petId,
    petName: req.body.petName || pet?.name || 'Mascota',
    owner: req.user.name,
    ownerId: req.userId,
    avatar: req.body.avatar || pet?.avatar || '',
    image: req.body.image,
    caption: req.body.caption || '',
    likes: 0,
    createdAt: Date.now(),
  };
  db.posts.unshift(post);
  saveDb(db);
  res.json(post);
});

app.post('/api/posts/:id/like', (req, res) => {
  const post = db.posts.find(p => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'No encontrado' });
  post.likes = (post.likes || 0) + 1;
  saveDb(db);
  res.json({ likes: post.likes });
});

app.delete('/api/posts/:id', auth, (req, res) => {
  const idx = db.posts.findIndex(p => p.id === req.params.id && p.ownerId === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'No encontrado' });
  db.posts.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});

// ---------- Location (GPS) ----------
app.post('/api/pets/:id/location', auth, (req, res) => {
  const pet = db.pets.find(p => p.id === req.params.id && p.ownerId === req.userId);
  if (!pet) return res.status(404).json({ error: 'No encontrada' });
  pet.gps = {
    lat: Number(req.body.lat),
    lng: Number(req.body.lng),
    updatedAt: Date.now(),
  };
  saveDb(db);
  res.json(pet.gps);
});

// ---------- Meetings (playdates) ----------
app.get('/api/meetings', auth, (req, res) => {
  const meetings = db.meetings
    .filter(m => m.ownerId === req.userId || m.otherOwnerId === req.userId)
    .sort((a, b) => a.dateTime.localeCompare(b.dateTime));
  res.json(meetings);
});

app.post('/api/meetings', auth, (req, res) => {
  const { myPetId, otherPetId, otherOwnerId, dateTime, place, lat, lng, notes } = req.body || {};
  if (!myPetId || !otherPetId || !dateTime || !place) {
    return res.status(400).json({ error: 'Faltan datos' });
  }
  const myPet = db.pets.find(p => p.id === myPetId && p.ownerId === req.userId);
  const otherPet = db.pets.find(p => p.id === otherPetId);
  if (!myPet || !otherPet) return res.status(404).json({ error: 'Mascota no encontrada' });
  const meeting = {
    id: randomUUID(),
    ownerId: req.userId,
    ownerName: req.user.name,
    myPetId,
    myPetName: myPet.name,
    otherPetId,
    otherPetName: otherPet.name,
    otherOwnerId: otherOwnerId || otherPet.ownerId,
    dateTime,
    place,
    lat: lat || null,
    lng: lng || null,
    notes: notes || '',
    status: 'pendiente',
    createdAt: Date.now(),
  };
  db.meetings.push(meeting);
  saveDb(db);
  res.json(meeting);
});

app.put('/api/meetings/:id', auth, (req, res) => {
  const m = db.meetings.find(x => x.id === req.params.id && (x.ownerId === req.userId || x.otherOwnerId === req.userId));
  if (!m) return res.status(404).json({ error: 'No encontrado' });
  if (req.body.status) m.status = req.body.status;
  saveDb(db);
  res.json(m);
});

app.delete('/api/meetings/:id', auth, (req, res) => {
  const idx = db.meetings.findIndex(x => x.id === req.params.id && x.ownerId === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'No encontrado' });
  db.meetings.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});

// ---------- Profiles (mock + user pets) ----------
function toProfile(p) {
  return {
    id: p.id, ownerId: p.ownerId, owner: p.owner, name: p.name, species: p.species,
    breed: p.breed, age: p.age, gender: p.gender, weight: p.weight, bio: p.bio,
    avatar: p.avatar, photos: [p.avatar], location: p.location || 'Mi ubicación',
    gps: p.gps || null, gpsEnabled: !!p.gpsEnabled, gpsDevice: p.gpsDevice || '',
    isMine: false,
  };
}

app.get('/api/profiles', (req, res) => {
  const userPets = db.pets.filter(p => p.ownerId !== 'system').map(toProfile);
  const systemPets = db.pets.filter(p => p.ownerId === 'system').map(toProfile);
  res.json([...userPets, ...systemPets]);
});

// ---------- Places ----------
function generateNearbyPlaces(lat, lng) {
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

app.get('/api/places', (req, res) => {
  const lat = parseFloat(req.query.lat) || -17.3935;
  const lng = parseFloat(req.query.lng) || -66.1570;
  res.json(generateNearbyPlaces(lat, lng));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`PetSocial server running on http://0.0.0.0:${PORT}`);
});
