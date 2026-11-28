import { useState } from 'react';
import { HEALTH_GUIDES } from '../data/healthInfo';

export default function Guide() {
  const [open, setOpen] = useState('alimentacion');

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Guía de cuidado de mascotas</h1>
      <p className="text-gray-500">Información sobre alimentación, ejercicio, enfermedades y cuidados básicos.</p>

      <div className="space-y-4">
        {HEALTH_GUIDES.map(g => (
          <div key={g.id} className={`rounded-2xl border ${g.color} overflow-hidden`}>
            <button
              onClick={() => setOpen(open === g.id ? null : g.id)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <span className="flex items-center gap-3 font-semibold text-gray-800 text-lg">
                <span className="text-2xl">{g.icon}</span> {g.title}
              </span>
              <span className="text-gray-500 text-xl">{open === g.id ? '−' : '+'}</span>
            </button>
            {open === g.id && (
              <div className="p-4 pt-0 space-y-4">
                {g.sections.map(s => (
                  <div key={s.subtitle}>
                    <h3 className="font-semibold text-gray-700 mb-2">{s.subtitle}</h3>
                    <ul className="list-disc pl-5 space-y-1 text-gray-600 text-sm">
                      {s.items.map((it, i) => <li key={i}>{it}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
        <h2 className="font-semibold text-gray-800 mb-2">⚠️ Aviso</h2>
        <p className="text-sm text-gray-600">
          Esta guía es informativa y no sustituye la consulta veterinaria. Ante cualquier síntoma o duda, consulta a tu veterinario.
        </p>
      </div>
    </div>
  );
}
