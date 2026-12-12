import { capitalizar } from './traducciones-tipos';

export function traducirGeneracion(raw: string | null): string {
  if (!raw) return 'Desconocida';
  const parts = raw.split('-');
  if (parts.length >= 2) return 'Generación ' + parts[1].toUpperCase();
  return capitalizar(raw);
}

export function traducirGenero(genderRate: number | null): string {
  if (genderRate === null || genderRate === -1) return 'Sin género';
  if (genderRate === 0) return '♂ 100%';
  if (genderRate === 8) return '♀ 100%';
  const femaleChance = (genderRate / 8.0) * 100;
  const maleChance = 100 - femaleChance;
  return `♂ ${maleChance.toFixed(1)}% / ♀ ${femaleChance.toFixed(1)}%`;
}

export function traducirGrupoHuevo(raw: string): string {
  const map: Record<string, string> = {
    monster: 'Monstruo',
    water1: 'Acuático 1',
    water2: 'Acuático 2',
    water3: 'Acuático 3',
    bug: 'Bicho',
    flying: 'Volador',
    field: 'Campo',
    fairy: 'Hada',
    grass: 'Planta',
    'human-shape': 'Humanoide',
    mineral: 'Mineral',
    amorphous: 'Amorfo',
    ditto: 'Ditto',
    dragon: 'Dragón',
    undiscovered: 'Desconocido',
  };
  return map[raw] ?? capitalizar(raw);
}

export function traducirStat(stat: string): string {
  const map: Record<string, string> = {
    hp: 'Salud',
    attack: 'Ataque',
    defense: 'Defensa',
    'special-attack': 'Ataque Esp.',
    'special-defense': 'Defensa Esp.',
    speed: 'Velocidad',
  };
  return map[stat] ?? capitalizar(stat);
}

export function traducirCategoria(raw: string): string {
  const map: Record<string, string> = {
    physical: 'Físico',
    special: 'Especial',
    status: 'Estado',
  };
  return map[raw] ?? capitalizar(raw);
}