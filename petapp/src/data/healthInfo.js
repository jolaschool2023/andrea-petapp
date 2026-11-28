// src/data/healthInfo.js

export const RECOMMENDED_VACCINES = {
  Perro: [
    { name: 'Rabia', description: 'Obligatoria por ley en muchos países. Refuerzo anual.', essential: true },
    { name: 'Parvovirus', description: 'Enfermedad grave en cachorros. Esquema inicial + refuerzo.', essential: true },
    { name: 'Moquillo', description: 'Viral, afecta respiratorio y nervioso. Esencial.', essential: true },
    { name: 'Hepatitis', description: 'Adenovirus canino. Incluida en la polivalente.', essential: true },
    { name: 'Leptospirosis', description: 'Bacteriana, zoonótica. Refuerzo anual.', essential: true },
    { name: 'Parainfluenza', description: 'Tos de las perreras. Refuerzo anual.', essential: false },
    { name: 'Bordetella', description: 'Tos de las perreras (bacteriana).', essential: false },
    { name: 'Coronavirus', description: 'Gastrointestinal. Opcional según riesgo.', essential: false },
  ],
  Gato: [
    { name: 'Triple felina', description: 'Panleucopenia, calicivirus y rinotraqueitis.', essential: true },
    { name: 'Rabia', description: 'Recomendada, obligatoria en algunas zonas.', essential: true },
    { name: 'Leucemia felina', description: 'FeLV. Recomendada para gatos con acceso exterior.', essential: false },
    { name: 'Clamidia', description: 'Conjuntivitis. Opcional.', essential: false },
  ],
  Conejo: [
    { name: 'Mixomatosis', description: 'Viral, mortal. Refuerzo anual.', essential: true },
    { name: 'VHD', description: 'Enfermedad hemorrágica viral. Refuerzo anual.', essential: true },
  ],
  Ave: [
    { name: 'Polivalente aviar', description: 'Según especie y criador.', essential: false },
  ],
  Otro: [],
};

export const HEALTH_GUIDES = [
  {
    id: 'alimentacion',
    title: 'Alimentación',
    icon: '🍖',
    color: 'bg-amber-50 border-amber-200',
    sections: [
      {
        subtitle: 'Perros',
        items: [
          'Alimento balanceado de calidad acorde a la edad (cachorro, adulto, senior).',
          'Evita huesos cocidos, chocolate, uva/pasa, cebolla, ajo y xilitol.',
          'Agua fresca disponible todo el día.',
          'Raciones según peso y actividad; evita sobrealimentación.',
          'Premios no deben superar el 10% de la dieta diaria.',
        ],
      },
      {
        subtitle: 'Gatos',
        items: [
          'Dieta alta en proteína animal; evita solo carbohidratos.',
          'No des leche de vaca (intolerancia a la lactosa).',
          'Comida húmeda ayuda a la hidratación.',
          'Evita pescado crudo en exceso (tiaminasa).',
        ],
      },
      {
        subtitle: 'General',
        items: [
          'Cambios de dieta gradual (7-10 días).',
          'Consulta al veterinario ante cambios de peso o apetito.',
        ],
      },
    ],
  },
  {
    id: 'ejercicio',
    title: 'Ejercicio y actividad',
    icon: '🏃',
    color: 'bg-green-50 border-green-200',
    sections: [
      {
        subtitle: 'Perros',
        items: [
          'Paseos diarios de 20-60 min según raza y edad.',
          'Juegos de olfato, búsqueda y entrenamiento básico.',
          'Evita ejercicio intenso en cachorros (daño articular).',
          'Razas braquicéfalas: cuidado con el calor.',
          'Enriquecimiento ambiental: juguetes rotativos.',
        ],
      },
      {
        subtitle: 'Gatos',
        items: [
          'Juego interactivo 10-15 min, 2-3 veces al día.',
          'Rascadores y árboles para trepar.',
          'Estimulación mental: puzzles de comida.',
        ],
      },
    ],
  },
  {
    id: 'enfermedades',
    title: 'Enfermedades comunes',
    icon: '🩺',
    color: 'bg-red-50 border-red-200',
    sections: [
      {
        subtitle: 'Perros',
        items: [
          'Parvovirus: vómito, diarrea con sangre. Urgencia veterinaria.',
          'Moquillo: fiebre, secreciones, convulsiones.',
          'Leptospirosis: ictericia, insuficiencia renal.',
          'Otitis: sacudidas de cabeza, mal olor.',
          'Displasia de cadera: cojera en razas grandes.',
          'Gastritis/enteritis por cambios bruscos de dieta.',
        ],
      },
      {
        subtitle: 'Gatos',
        items: [
          'Rinotraqueitis/calicivirus: estornudos, úlceras orales.',
          'Panleucopenia: fiebre, vómito, diarrea.',
          'Leucemia felina (FeLV): inmunosupresión.',
          'Insuficiencia renal crónica: común en seniors.',
          'Obstrucción urinaria: emergencia (machos).',
        ],
      },
      {
        subtitle: 'Señales de alarma',
        items: [
          'Falta de apetito >24h, vómito repetido, diarrea con sangre.',
          'Dificultad para respirar, convulsiones, colapso.',
          'No orinar o no defecar, dolor abdominal.',
          'Ante cualquiera, acude al veterinario.',
        ],
      },
    ],
  },
  {
    id: 'cuidados',
    title: 'Cuidados básicos',
    icon: '🛁',
    color: 'bg-blue-50 border-blue-200',
    sections: [
      {
        subtitle: 'Higiene',
        items: [
          'Baño cada 3-6 semanas según raza y actividad.',
          'Cepillado regular para evitar nudos y pelo muerto.',
          'Limpieza de oídos y corte de uñas.',
          'Higiene dental: cepillo o snacks dentales.',
        ],
      },
      {
        subtitle: 'Prevención',
        items: [
          'Desparasitación interna cada 3-6 meses.',
          'Antipulgas/garrapatas mensual.',
          'Control veterinario anual (seniors cada 6 meses).',
          'Identificación: microchip y collar con placa.',
        ],
      },
      {
        subtitle: 'Bienestar',
        items: [
          'Socialización temprana en cachorros.',
          'Evita dejar solo por largos periodos; ansiedad por separación.',
          'Espacio seguro y descanso adecuado.',
        ],
      },
    ],
  },
];
