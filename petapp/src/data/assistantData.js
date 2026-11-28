// src/data/assistantData.js

export const SYMPTOMS = [
  'Vómito',
  'Diarrea',
  'Pérdida de apetito',
  'Letargo / decaimiento',
  'Tos',
  'Estornudos',
  'Rascado excesivo',
  'Sed excesiva',
  'Orina frecuente',
  'Cojera',
  'Convulsiones',
  'Fiebre',
  'Dificultad para respirar',
  'Secreción ocular/nasal',
];

// Rules ordered by severity (first match with highest priority wins)
export const DIAGNOSIS_RULES = [
  {
    id: 'convulsions',
    match: (s) => s.includes('Convulsiones'),
    condition: 'Posible epilepsia, intoxicación o trastorno neurológico',
    severity: 'Emergencia',
    advice: 'Acude de inmediato al veterinario. Mantén a la mascota en un lugar seguro y tranquilo, evita sujetarla. No administres medicamentos sin indicación.',
    diet: 'No forzar alimentación. Ofrece agua fresca en pequeñas cantidades. Una vez estable, dieta blanda (arroz + pollo hervido) por 24-48h.',
  },
  {
    id: 'breathing',
    match: (s) => s.includes('Dificultad para respirar'),
    condition: 'Posible obstrucción de vías, edema pulmonar o problema cardíaco',
    severity: 'Emergencia',
    advice: 'Urgencia veterinaria. Mantén a la mascota calmada, sin ejercicio, en ambiente fresco.',
    diet: 'Dieta habitual blanda si puede comer; prioriza hidratación. Evita sobrealimentar.',
  },
  {
    id: 'diabetes',
    match: (s) => s.includes('Sed excesiva') && s.includes('Orina frecuente'),
    condition: 'Posible diabetes mellitus o insuficiencia renal',
    severity: 'Alta',
    advice: 'Consulta veterinaria pronto para análisis de sangre y orina. Controla el peso.',
    diet: 'Dieta alta en fibra y baja en carbohidratos simples; proteína de calidad. Evita snacks azucarados. Fracciona en 2-3 comidas.',
  },
  {
    id: 'gastro',
    match: (s) => s.includes('Vómito') && s.includes('Diarrea'),
    condition: 'Gastroenteritis / intoxicación alimentaria',
    severity: 'Moderada',
    advice: 'Ayuno de 12h (agua disponible). Si persiste más de 24h, hay sangre o decaimiento, acude al veterinario.',
    diet: 'Dieta blanda: arroz hervido + pollo sin piel y sin hueso, en pequeñas porciones 4-5 veces al día durante 2-3 días. Reintroduce el alimento habitual gradualmente.',
  },
  {
    id: 'vomit',
    match: (s) => s.includes('Vómito'),
    condition: 'Irritación gástrica, cambio de dieta o ingesta de algo indebido',
    severity: 'Moderada',
    advice: 'Ayuno suave 6-12h, observa. Si hay sangre, dolor o repetición, consulta.',
    diet: 'Dieta blanda fraccionada; evita grasas. Hidratación constante.',
  },
  {
    id: 'diarrhea',
    match: (s) => s.includes('Diarrea'),
    condition: 'Trastorno intestinal, parásitos o cambio de dieta',
    severity: 'Moderada',
    advice: 'Hidratación. Si hay sangre, moco o más de 2 días, consulta. Desparasitación si corresponde.',
    diet: 'Arroz + pollo hervido o dieta gastrointestinal veterinaria. Probióticos si el vet lo indica.',
  },
  {
    id: 'respiratory',
    match: (s) => s.includes('Tos') || s.includes('Estornudos'),
    condition: 'Posible infección respiratoria (tos de las perreras, gripe felina)',
    severity: 'Moderada',
    advice: 'Reposo, evitar frío y humo. Si hay fiebre o dificultad respiratoria, consulta.',
    diet: 'Dieta habitual de buena calidad; aumenta la hidratación. Comida húmeda si hay congestión nasal.',
  },
  {
    id: 'skin',
    match: (s) => s.includes('Rascado excesivo'),
    condition: 'Alergia, dermatitis o parásitos externos (pulgas/garrapatas)',
    severity: 'Baja-Moderada',
    advice: 'Revisa pulgas/garrapatas, baña con shampoo adecuado. Si persiste, consulta para pruebas de alergia.',
    diet: 'Dieta hipoalergénica (proteína novel o hidrolizada) durante 6-8 semanas. Evita premios variados.',
  },
  {
    id: 'lameness',
    match: (s) => s.includes('Cojera'),
    condition: 'Lesión musculoesquelética, displasia o artritis',
    severity: 'Moderada',
    advice: 'Reposo, evita saltos y escaleras. Si hay dolor o inflamación, consulta. Control de peso.',
    diet: 'Dieta con omega-3 (pescado) y control calórico para evitar sobrepeso. Suplementos articulares si el vet lo indica.',
  },
  {
    id: 'anorexia',
    match: (s) => s.includes('Pérdida de apetito') && s.includes('Letargo / decaimiento'),
    condition: 'Infección sistémica, dolor o enfermedad crónica',
    severity: 'Alta',
    advice: 'Consulta veterinaria. Monitorea temperatura y hidratación.',
    diet: 'Ofrece comida apetecible (húmeda, tibia). No fuerces. Caldo de pollo bajo en sal como estímulo.',
  },
  {
    id: 'fever',
    match: (s) => s.includes('Fiebre'),
    condition: 'Proceso infeccioso',
    severity: 'Moderada-Alta',
    advice: 'Consulta veterinaria para identificar la causa. No administres antipiréticos humanos.',
    diet: 'Hidratación prioritaria; dieta blanda y fraccionada.',
  },
  {
    id: 'eyes',
    match: (s) => s.includes('Secreción ocular/nasal'),
    condition: 'Conjuntivitis, gripe o infección respiratoria',
    severity: 'Baja-Moderada',
    advice: 'Limpia con solución salina. Si hay color, dolor o fiebre, consulta.',
    diet: 'Dieta habitual de calidad; hidratación.',
  },
  {
    id: 'generic',
    match: () => true,
    condition: 'Síntomas inespecíficos',
    severity: 'A evaluar',
    advice: 'Observa 24h. Si persisten o empeoran, consulta al veterinario.',
    diet: 'Dieta habitual de buena calidad, hidratación adecuada.',
  },
];

export function diagnose(symptoms) {
  const sorted = [...DIAGNOSIS_RULES].sort((a, b) => 0);
  // find first matching by priority order (array order already by severity)
  for (const rule of DIAGNOSIS_RULES) {
    if (rule.match(symptoms)) return rule;
  }
  return DIAGNOSIS_RULES[DIAGNOSIS_RULES.length - 1];
}

export function generatePlan(pet) {
  if (!pet) return null;
  const species = pet.species;
  const age = Number(pet.age) || 0;
  const weight = Number(pet.weight) || 0;
  const breed = (pet.breed || '').toLowerCase();
  const isBrachy = /bulldog|pug|boxer|shih|pequin/i.test(breed);
  const isLarge = /pastor|retriever|labrador|husky|rottweiler|doberman|gran dan/i.test(breed);
  const isHighEnergy = /border collie|husky|pastor|retriever|dalmata|jack russell/i.test(breed);

  const lines = [];
  const meals = [];
  const activities = [];
  const notes = [];

  // Weekly plan templates
  let breakfastOptions = [];
  let lunchOptions = [];
  let dinnerOptions = [];
  let snackOptions = [];
  let mealsPerDay = 2;

  if (species === 'Perro') {
    if (age < 1) {
      meals.push('3-4 comidas al día de alimento para cachorros.');
      meals.push('Proteína 25-30%, calcio y DHA para desarrollo.');
      activities.push('Paseos cortos: 5 min por mes de edad, 2-3 veces al día.');
      activities.push('Evita escaleras y saltos (protege articulaciones).');
      notes.push('Socialización y educación temprana.');
      mealsPerDay = 4;
      breakfastOptions = ['Croquetas cachorro + 1 huevo cocido', 'Papilla de avena con pollo desmenuzado', 'Yogur natural + croquetas cachorro'];
      lunchOptions = ['Arroz + pollo hervido + zanahoria', 'Croquetas cachorro + caldo de pollo', 'Puré de calabaza + pollo'];
      dinnerOptions = ['Croquetas cachorro + verduras cocidas', 'Arroz integral + pavo hervido', 'Croquetas cachorro + huevo'];
      snackOptions = ['Snack dental para cachorro', 'Zanahoria baby', 'Cubito de hielo de caldo'];
    } else if (age <= 7) {
      meals.push('2 comidas al día de alimento adulto de calidad.');
      if (isHighEnergy) meals.push('Considera fórmula para perros activos.');
      activities.push(isHighEnergy ? '60-90 min de ejercicio diario (paseo + juego).' : '30-60 min de paseo y juego diario.');
      if (isBrachy) notes.push('Raza braquicéfala: evita calor y ejercicio intenso; hidratación.');
      if (isLarge) notes.push('Razas grandes: control de peso para proteger caderas.');
      mealsPerDay = 2;
      breakfastOptions = ['Croquetas adulto + 1 huevo cocido', 'Arroz + pollo hervido + verduras', 'Croquetas adulto + yogur natural'];
      lunchOptions = ['Croquetas adulto (ración completa)', 'Arroz integral + pavo + zanahoria', 'Croquetas adulto + caldo de pollo'];
      dinnerOptions = ['Croquetas adulto + verduras cocidas', 'Pescado hervido + arroz', 'Croquetas adulto + huevo cocido'];
      snackOptions = ['Snack dental', 'Manzana en cubos (sin semillas)', 'Zanahoria'];
    } else {
      meals.push('2 comidas de alimento senior (menor caloría, soporte articular).');
      meals.push('Control de peso; evita sobrealimentación.');
      activities.push('20-30 min de paseo suave; natación si es posible.');
      notes.push('Chequeo veterinario cada 6 meses; suplementos articulares si el vet lo indica.');
      mealsPerDay = 2;
      breakfastOptions = ['Croquetas senior + aceite de salmón', 'Avena + pollo desmenuzado', 'Croquetas senior + huevo'];
      lunchOptions = ['Croquetas senior (ración controlada)', 'Arroz + pavo + calabaza', 'Croquetas senior + verduras'];
      dinnerOptions = ['Croquetas senior + pescado hervido', 'Arroz integral + pollo', 'Croquetas senior + yogur'];
      snackOptions = ['Snack bajo en calorías', 'Pepino en rodajas', 'Galleta senior'];
    }
  } else if (species === 'Gato') {
    if (age < 1) {
      meals.push('3-4 comidas de alimento kitten.');
      activities.push('Juego interactivo corto varias veces al día.');
      mealsPerDay = 3;
      breakfastOptions = ['Croquetas kitten + leche de gata', 'Pate de pollo (kitten)', 'Croquetas kitten humedecidas'];
      lunchOptions = ['Croquetas kitten', 'Pate de pescado', 'Croquetas kitten + caldo'];
      dinnerOptions = ['Croquetas kitten', 'Pate de pollo', 'Croquetas kitten + huevo'];
      snackOptions = ['Snack kitten', 'Atún al natural (ocasional)'];
    } else if (age <= 10) {
      meals.push('2 comidas de alimento adulto alto en proteína animal.');
      meals.push('Incluye comida húmeda para hidratación.');
      activities.push('Juego interactivo 10-15 min, 2-3 veces al día.');
      activities.push('Rascadores y enriquecimiento ambiental.');
      mealsPerDay = 2;
      breakfastOptions = ['Croquetas adulto + pate de pollo', 'Croquetas adulto', 'Pate de pescado + croquetas'];
      lunchOptions = ['Croquetas adulto (ración)', 'Pate de pollo', 'Croquetas adulto + caldo de pollo'];
      dinnerOptions = ['Croquetas adulto + pate', 'Pescado hervido + croquetas', 'Croquetas adulto + huevo'];
      snackOptions = ['Snack dental felino', 'Malta', 'Atún al natural (ocasional)'];
    } else {
      meals.push('2 comidas de alimento senior (renal, control de peso).');
      activities.push('Juego suave; evita saltos altos.');
      notes.push('Control veterinario cada 6 meses; monitoreo renal.');
      mealsPerDay = 2;
      breakfastOptions = ['Croquetas senior renal + pate', 'Croquetas senior', 'Pate de pollo bajo en fósforo'];
      lunchOptions = ['Croquetas senior', 'Pate de pescado', 'Croquetas senior + caldo'];
      dinnerOptions = ['Croquetas senior + pate', 'Pescado hervido', 'Croquetas senior + huevo'];
      snackOptions = ['Snack senior', 'Malta'];
    }
  } else if (species === 'Conejo') {
    meals.push('Heno de calidad ilimitado (80% de la dieta).');
    meals.push('Verduras frescas diarias; pellets limitados.');
    meals.push('Agua fresca siempre.');
    activities.push('Tiempo fuera de la jaula 2-4h diarias; exploración segura.');
    notes.push('Evita cambios bruscos; cuidado con el calor.');
    mealsPerDay = 3;
    breakfastOptions = ['Heno + pellets (1/8 taza)', 'Heno + hojas de lechuga', 'Heno + cilantro'];
    lunchOptions = ['Verduras mixtas (zanahoria, apio)', 'Heno + pimiento', 'Heno + hojas de remolacha'];
    dinnerOptions = ['Heno + pellets', 'Heno + hojas verdes', 'Heno + brócoli'];
    snackOptions = ['Manzana (1 rodaja)', 'Zanahoria baby', 'Hierba fresca'];
  } else {
    meals.push('Consulta al veterinario para un plan específico de la especie.');
    activities.push('Actividad adecuada a la especie.');
    mealsPerDay = 2;
    breakfastOptions = ['Alimento balanceado'];
    lunchOptions = ['Alimento balanceado'];
    dinnerOptions = ['Alimento balanceado'];
    snackOptions = ['Snack adecuado'];
  }

  if (weight > 0) {
    meals.push(`Peso actual: ${weight} kg. Ajusta porciones según la guía del alimento y condición corporal.`);
  }
  if (pet.gender) notes.push(`Sexo: ${pet.gender}.`);

  // Build weekly plan
  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const pick = (arr, i) => arr[i % arr.length];
  const weeklyPlan = days.map((day, i) => {
    const dayMeals = [];
    if (mealsPerDay >= 1) dayMeals.push({ time: 'Desayuno', dish: pick(breakfastOptions, i) });
    if (mealsPerDay >= 3) dayMeals.push({ time: 'Almuerzo', dish: pick(lunchOptions, i) });
    if (mealsPerDay >= 2) dayMeals.push({ time: 'Cena', dish: pick(dinnerOptions, i) });
    // snack for all
    dayMeals.push({ time: 'Snack', dish: pick(snackOptions, i) });
    return { day, meals: dayMeals };
  });

  return { meals, activities, notes, weeklyPlan, mealsPerDay };
}
