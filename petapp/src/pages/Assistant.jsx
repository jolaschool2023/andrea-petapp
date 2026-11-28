import { useState } from 'react';
import { Stethoscope, Utensils, Activity, AlertTriangle } from 'lucide-react';
import { usePet } from '../context/PetContext';
import { generatePlan, diagnose, SYMPTOMS } from '../data/assistantData';

export default function Assistant() {
  const { state } = usePet();
  const [tab, setTab] = useState('plan');
  const [selectedPet, setSelectedPet] = useState(state.pets[0]?.id || '');
  const [symptoms, setSymptoms] = useState([]);
  const [result, setResult] = useState(null);

  const pet = state.pets.find(p => p.id === selectedPet) || state.pets[0];
  const plan = pet ? generatePlan(pet) : null;

  const toggleSymptom = (s) => {
    setSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
    setResult(null);
  };

  const runDiagnosis = () => {
    setResult(diagnose(symptoms));
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Asistente de salud</h1>
      <p className="text-gray-500">Planes de dieta y actividad personalizados, y orientación por síntomas.</p>

      <div className="flex gap-2 border-b border-gray-200">
        {['plan', 'diagnosis'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
              tab === t ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {t === 'plan' ? 'Dieta y actividad' : 'Diagnóstico por síntomas'}
          </button>
        ))}
      </div>

      {tab === 'plan' && (
        <div className="space-y-4">
          {state.pets.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-gray-500 border border-gray-100">
              Registra primero una mascota en Salud.
            </div>
          ) : (
            <>
              <div className="flex gap-2 flex-wrap">
                {state.pets.map(p => (
                  <button key={p.id} onClick={() => setSelectedPet(p.id)}
                    className={`px-3 py-1.5 rounded-full text-sm ${selectedPet === p.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                    {p.name}
                  </button>
                ))}
              </div>

              {pet && plan && (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                      <img src={pet.avatar} alt={pet.name} className="w-12 h-12 rounded-full object-cover" />
                      <div>
                        <p className="font-bold text-gray-800">{pet.name}</p>
                        <p className="text-sm text-gray-500">{pet.breed} · {pet.age} años · {pet.weight} kg · {pet.gender}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                        <h3 className="font-semibold text-amber-800 mb-2 flex items-center gap-2"><Utensils className="w-4 h-4" /> Dieta recomendada</h3>
                        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                          {plan.meals.map((m, i) => <li key={i}>{m}</li>)}
                        </ul>
                      </div>
                      <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                        <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2"><Activity className="w-4 h-4" /> Actividad recomendada</h3>
                        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                          {plan.activities.map((a, i) => <li key={i}>{a}</li>)}
                        </ul>
                      </div>
                    </div>

                    {plan.notes.length > 0 && (
                      <div className="mt-4 bg-blue-50 rounded-xl p-4 border border-blue-100">
                        <h3 className="font-semibold text-blue-800 mb-2">Notas</h3>
                        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                          {plan.notes.map((n, i) => <li key={i}>{n}</li>)}
                        </ul>
                      </div>
                    )}

                    {plan.weeklyPlan && (
                      <div className="mt-4 bg-white rounded-xl p-4 border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-3">📅 Dieta semanal (platos)</h3>
                        <div className="space-y-3">
                          {plan.weeklyPlan.map(d => (
                            <div key={d.day} className="border border-gray-100 rounded-lg p-3">
                              <p className="font-semibold text-orange-700 mb-2">{d.day}</p>
                              <ul className="space-y-1 text-sm text-gray-700">
                                {d.meals.map((m, i) => (
                                  <li key={i} className="flex gap-2">
                                    <span className="font-medium text-gray-500 w-20 shrink-0">{m.time}:</span>
                                    <span>{m.dish}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-3">Porciones según peso/condición corporal. Ajusta con tu veterinario.</p>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">Orientación general. Ajusta con tu veterinario.</p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'diagnosis' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-orange-500" /> Selecciona los síntomas</h3>
            <p className="text-sm text-gray-500 mb-4">Marca todos los que observes en tu mascota.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SYMPTOMS.map(s => (
                <label key={s} className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition ${
                  symptoms.includes(s) ? 'bg-orange-50 border-orange-300' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}>
                  <input type="checkbox" checked={symptoms.includes(s)} onChange={() => toggleSymptom(s)} className="accent-orange-500" />
                  <span className="text-sm text-gray-700">{s}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={runDiagnosis} disabled={symptoms.length === 0}
                className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 disabled:bg-gray-300 text-sm">
                Analizar
              </button>
              <button onClick={() => { setSymptoms([]); setResult(null); }}
                className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 text-sm">
                Limpiar
              </button>
            </div>
          </div>

          {result && (
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className={`w-6 h-6 ${result.severity.includes('Emergencia') ? 'text-red-600' : result.severity.includes('Alta') ? 'text-amber-600' : 'text-blue-600'}`} />
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{result.condition}</h3>
                  <p className="text-sm text-gray-500">Severidad: {result.severity}</p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-1">Recomendación</h4>
                <p className="text-sm text-gray-600">{result.advice}</p>
              </div>
              <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                <h4 className="font-semibold text-amber-800 mb-1 flex items-center gap-2"><Utensils className="w-4 h-4" /> Dieta recomendada</h4>
                <p className="text-sm text-gray-700">{result.diet}</p>
              </div>
              <p className="text-xs text-gray-400">
                Orientación informativa, no es un diagnóstico médico. Ante duda o emergencia, acude al veterinario.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
