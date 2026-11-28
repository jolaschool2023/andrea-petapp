import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, api, getToken, setToken } from '../utils/api';

const PetContext = createContext(null);

export function PetProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [pets, setPets] = useState([]);
  const [posts, setPosts] = useState([]);
  const [vaccines, setVaccines] = useState({});
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [me, petsData, postsData, meetingsData] = await Promise.all([
        authApi.me(),
        api('/pets'),
        api('/posts'),
        api('/meetings'),
      ]);
      setCurrentUser(me);
      setPets(petsData);
      setPosts(postsData);
      setMeetings(meetingsData);
      const vMap = {};
      await Promise.all(petsData.map(async (p) => {
        try { vMap[p.id] = await api(`/pets/${p.id}/vaccines`); }
        catch (e) { vMap[p.id] = []; }
      }));
      setVaccines(vMap);
    } catch (e) {
      setToken(null);
      setCurrentUser(null);
      setPets([]);
      setPosts([]);
      setVaccines({});
      setMeetings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (getToken()) fetchAll();
    else setLoading(false);
  }, [fetchAll]);

  const login = async (email, password) => {
    const { token, user } = await authApi.login(email, password);
    setToken(token);
    await fetchAll();
    return user;
  };

  const register = async (name, email, password) => {
    const { token, user } = await authApi.register(name, email, password);
    setToken(token);
    await fetchAll();
    return user;
  };

  const logout = () => {
    setToken(null);
    setCurrentUser(null);
    setPets([]);
    setPosts([]);
    setVaccines({});
    setMeetings([]);
  };

  const addPet = async (pet) => {
    const created = await api('/pets', { method: 'POST', body: JSON.stringify(pet) });
    setPets(prev => [...prev, created]);
    setVaccines(prev => ({ ...prev, [created.id]: [] }));
    return created;
  };

  const updatePet = async (id, patch) => {
    const updated = await api(`/pets/${id}`, { method: 'PUT', body: JSON.stringify(patch) });
    setPets(prev => prev.map(p => p.id === id ? updated : p));
  };

  const removePet = async (id) => {
    await api(`/pets/${id}`, { method: 'DELETE' });
    setPets(prev => prev.filter(p => p.id !== id));
    setVaccines(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const addVaccine = async (petId, vaccine) => {
    const created = await api(`/pets/${petId}/vaccines`, { method: 'POST', body: JSON.stringify(vaccine) });
    setVaccines(prev => ({
      ...prev,
      [petId]: [...(prev[petId] || []), created],
    }));
  };

  const removeVaccine = async (petId, vaccineId) => {
    await api(`/pets/${petId}/vaccines/${vaccineId}`, { method: 'DELETE' });
    setVaccines(prev => ({
      ...prev,
      [petId]: (prev[petId] || []).filter(v => v.id !== vaccineId),
    }));
  };

  const addPost = async (post) => {
    const created = await api('/posts', { method: 'POST', body: JSON.stringify(post) });
    setPosts(prev => [created, ...prev]);
  };

  const removePost = async (id) => {
    await api(`/posts/${id}`, { method: 'DELETE' });
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  const toggleLike = async (postId) => {
    const res = await api(`/posts/${postId}/like`, { method: 'POST' });
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: res.likes } : p));
  };

  const updateLocation = async (petId, lat, lng) => {
    const gps = await api(`/pets/${petId}/location`, {
      method: 'POST', body: JSON.stringify({ lat, lng }),
    });
    setPets(prev => prev.map(p => p.id === petId ? { ...p, gps } : p));
    return gps;
  };

  const addMeeting = async (meeting) => {
    const created = await api('/meetings', { method: 'POST', body: JSON.stringify(meeting) });
    setMeetings(prev => [...prev, created]);
    return created;
  };

  const updateMeeting = async (id, patch) => {
    const updated = await api(`/meetings/${id}`, { method: 'PUT', body: JSON.stringify(patch) });
    setMeetings(prev => prev.map(m => m.id === id ? updated : m));
    return updated;
  };

  const removeMeeting = async (id) => {
    await api(`/meetings/${id}`, { method: 'DELETE' });
    setMeetings(prev => prev.filter(m => m.id !== id));
  };

  const value = {
    state: { currentUser, pets, posts, vaccines, meetings, loading },
    loading,
    login, register, logout,
    addPet, updatePet, removePet,
    addVaccine, removeVaccine,
    addPost, removePost, toggleLike,
    updateLocation,
    addMeeting, updateMeeting, removeMeeting,
  };

  return <PetContext.Provider value={value}>{children}</PetContext.Provider>;
}

export function usePet() {
  const ctx = useContext(PetContext);
  if (!ctx) throw new Error('usePet must be used within PetProvider');
  return ctx;
}
