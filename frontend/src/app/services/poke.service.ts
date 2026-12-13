import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of, catchError, switchMap } from 'rxjs';
import { TRADUCCIONES_TIPOS, traducirTipo, capitalizar } from '../data/traducciones-tipos';
import { calcularEfectividad, getTablaCompleta } from '../data/tabla-efectividad';
import { traducirGeneracion, traducirGenero, traducirGrupoHuevo, traducirStat, traducirCategoria } from '../data/traducciones';

export interface MiniPokemon {
  id: number;
  nombre: string;
  imagen: string;
}

export interface SuggestionDTO {
  id: number;
  nombre: string;
}

export interface ModeloHabilidad {
  nombre: string;
  nombreOriginal: string;
  esOculta: boolean;
  descripcion: string;
}

export interface ModeloMovimiento {
  nombre: string;
  tipo: string;
  tipoEspanol: string;
  poder: number | null;
  precision: number | null;
  pp: number;
  nivel: number | null;
  descripcion: string;
  categoria: string;
  metodo: string;
}

export interface EvoNode {
  id: number;
  nombre: string;
}

export interface ModeloPokemon {
  id: number;
  nombre: string;
  imagen: string;
  altura: number;
  peso: number;
  tiposEspanol: string[];
  tiposOriginales: string[];
  estadisticasBase: { [key: string]: number };
  habilidades: ModeloHabilidad[];
  descripcion: string;
  generacion: string;
  gruposHuevo: string[];
  genero: string;
  preEvolucion: EvoNode | null;
  evolucionesFuturas: EvoNode[];
  debilidades: { [tipo: string]: number };
  resistencias: { [tipo: string]: number };
  inmunidades: { [tipo: string]: string };
  traduccionTipos: { [tipo: string]: string };
}

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

@Injectable({ providedIn: 'root' })
export class PokeService {
  private http = inject(HttpClient);
  private cacheSugerencias: SuggestionDTO[] | null = null;

  getPokemonInfo(id: string | number): Observable<ModeloPokemon> {
    const idStr = id.toString().toLowerCase();

    return forkJoin({
      base: this.http.get<any>(`${POKEAPI_BASE}/pokemon/${idStr}`),
      species: this.http.get<any>(`${POKEAPI_BASE}/pokemon-species/${idStr}`).pipe(
        catchError(() => of(null))
      ),
    }).pipe(
      switchMap(({ base, species }) => {
        const pokemon = this.construirPokemon(base, species);
        
        if (species?.evolution_chain?.url) {
          return this.http.get<any>(species.evolution_chain.url).pipe(
            map(chain => this.procesarEvoluciones(pokemon, chain, id)),
            catchError(() => of(pokemon))
          );
        }
        
        return of(pokemon);
      })
    );
  }

  getMovimientos(id: string | number): Observable<{ [metodo: string]: ModeloMovimiento[] }> {
    const idStr = id.toString().toLowerCase();

    return this.http.get<any>(`${POKEAPI_BASE}/pokemon/${idStr}`).pipe(
      switchMap(base => this.procesarMovimientos(base))
    );
  }

  private procesarMovimientos(base: any): Observable<{ [metodo: string]: ModeloMovimiento[] }> {
    const porMetodo = new Map<string, { method: string; level: number }>();

    for (const mNode of base.moves || []) {
      const moveName: string = mNode.move.name;
      const vgd: any[] = mNode.version_group_details || [];
      if (vgd.length === 0) continue;

      const latestVGD = vgd[vgd.length - 1];
      const method: string = latestVGD.move_learn_method.name;
      const level: number = latestVGD.level_learned_at;

      porMetodo.set(moveName, { method, level });
    }

    const metodosOrden = ['level-up', 'machine', 'egg', 'tutor'];
    const metodosEsp = ['nivel', 'maquina', 'huevo', 'tutor'];

    const observaciones: Observable<any>[] = [];
    const indices: { metodoEsp: string; method: string }[] = [];

    for (let i = 0; i < metodosOrden.length; i++) {
      const method = metodosOrden[i];
      const metodoEsp = metodosEsp[i];

      const filtrados: { name: string; level: number }[] = [];
      for (const [moveName, data] of porMetodo) {
        if (data.method === method) {
          filtrados.push({ name: moveName, level: data.level });
        }
      }

      const limite = method === 'machine' ? 30 : 40;
      const limitados = filtrados.slice(0, limite);

      for (const entry of limitados) {
        const nivel = method === 'level-up' ? entry.level : 0;
        const obs = this.obtenerDetalleMovimiento(entry.name, metodoEsp, nivel);
        observaciones.push(obs);
        indices.push({ metodoEsp, method });
      }
    }

    if (observaciones.length === 0) {
      return of({});
    }

    return forkJoin(observaciones).pipe(
      map((movimientos: ModeloMovimiento[]) => {
        const resultado: Record<string, ModeloMovimiento[]> = {};

        for (let i = 0; i < movimientos.length; i++) {
          const { metodoEsp } = indices[i];
          if (!resultado[metodoEsp]) {
            resultado[metodoEsp] = [];
          }
          resultado[metodoEsp].push(movimientos[i]);
        }

        for (const metodo of Object.keys(resultado)) {
          if (metodo === 'nivel') {
            resultado[metodo].sort((a, b) => (a.nivel ?? 0) - (b.nivel ?? 0));
          } else {
            resultado[metodo].sort((a, b) => (a.nombre ?? '').localeCompare(b.nombre ?? ''));
          }
        }

        return resultado;
      })
    );
  }

  getGeneracion(idGen: number): Observable<MiniPokemon[]> {
    return this.http.get<any>(`${POKEAPI_BASE}/generation/${idGen}`).pipe(
      map(genJson => {
        const species: any[] = genJson.pokemon_species || [];
        const lista: MiniPokemon[] = species.map(s => {
          const url: string = s.url;
          const parts = url.split('/').filter(p => p !== '');
          const idStr = parts[parts.length - 1];
          const id = parseInt(idStr, 10);
          
          return { 
            id, 
            nombre: capitalizar(s.name), 
            imagen: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
          };
        });
        lista.sort((a, b) => a.id - b.id);
        return lista;
      })
    );
  }

  getTablaTipos(): Observable<{ [atk: string]: { [def: string]: number } }> {
    return of(getTablaCompleta());
  }

  getTraduccionesTipos(): Observable<{ [key: string]: string }> {
    return of(TRADUCCIONES_TIPOS);
  }

  getSuggestions(): Observable<SuggestionDTO[]> {
    if (this.cacheSugerencias) return of(this.cacheSugerencias);

    return this.http.get<any>(`${POKEAPI_BASE}/pokemon-species?limit=2000`).pipe(
      map(response => {
        const results: any[] = response.results || [];
        const sugerencias: SuggestionDTO[] = results.map((res: any) => {
          const url: string = res.url;
          const parts = url.split('/');
          const idStr = parts[parts.length - 1] === '' ? parts[parts.length - 2] : parts[parts.length - 1];
          return { id: parseInt(idStr, 10), nombre: capitalizar(res.name) };
        });
        this.cacheSugerencias = sugerencias;
        return sugerencias;
      }),
      catchError(() => of([]))
    );
  }

  private construirPokemon(base: any, species: any): ModeloPokemon {
    const nombre = capitalizar(base.name);
    const id: number = base.id;
    const altura = base.height / 10.0;
    const peso = base.weight / 10.0;

    const imagen = base.sprites?.other?.['official-artwork']?.front_default || '';

    const tiposOriginales: string[] = [];
    const tiposEspanol: string[] = [];
    for (const tNode of base.types || []) {
      const tName: string = tNode.type.name;
      tiposOriginales.push(tName);
      tiposEspanol.push(traducirTipo(tName));
    }

    const estadisticasBase: Record<string, number> = {};
    for (const sNode of base.stats || []) {
      estadisticasBase[traducirStat(sNode.stat.name)] = sNode.base_stat;
    }

    const efectividad = calcularEfectividad(tiposOriginales);

    const habilidades: ModeloHabilidad[] = [];
    for (const hNode of base.abilities || []) {
      const hab = hNode.ability;
      habilidades.push({
        nombre: capitalizar(hab.name.replace(/-/g, ' ')),
        nombreOriginal: hab.name,
        esOculta: hNode.is_hidden,
        descripcion: '',
      });
    }

    const modelo: ModeloPokemon = {
      id,
      nombre,
      imagen,
      altura,
      peso,
      tiposEspanol,
      tiposOriginales,
      estadisticasBase,
      habilidades,
      descripcion: 'Sin descripción',
      generacion: 'Desconocida',
      gruposHuevo: [],
      genero: 'Desconocido',
      preEvolucion: null,
      evolucionesFuturas: [],
      debilidades: efectividad.debilidades,
      resistencias: efectividad.resistencias,
      inmunidades: efectividad.inmunidades,
      traduccionTipos: TRADUCCIONES_TIPOS,
    };

    if (species) {
      modelo.generacion = traducirGeneracion(species.generation?.name ?? null);
      modelo.genero = traducirGenero(species.gender_rate ?? null);

      const huevos: string[] = [];
      for (const e of species.egg_groups || []) {
        huevos.push(traducirGrupoHuevo(e.name));
      }
      modelo.gruposHuevo = huevos;

      if (species.evolves_from_species) {
        const url: string = species.evolves_from_species.url;
        const parts = url.split('/').filter((p: string) => p !== '');
        const id = parseInt(parts[parts.length - 1], 10);
        modelo.preEvolucion = { id, nombre: capitalizar(species.evolves_from_species.name) };
      }
    }

    if (species) {
      for (const f of species.flavor_text_entries || []) {
        if (f.language?.name === 'es') {
          modelo.descripcion = (f.flavor_text || '').replace(/\n/g, ' ').replace(/\f/g, ' ');
          break;
        }
      }
    }

    return modelo;
  }

  private procesarEvoluciones(pokemon: ModeloPokemon, chain: any, pokemonId: string | number): ModeloPokemon {
    const evoluciones: EvoNode[] = [];
    const cadena: any[] = [];
    
    const chainNode = chain.chain;
    if (!chainNode) return pokemon;

    let actual = chainNode;
    let encontrado = false;
    
    while (actual) {
      if (actual.species) {
        const url: string = actual.species.url;
        const parts = url.split('/').filter((p: string) => p !== '');
        const id = parseInt(parts[parts.length - 1], 10);
        
        cadena.push({ id, node: actual });
        
        if (id === parseInt(pokemonId.toString(), 10)) {
          encontrado = true;
        }
      }
      actual = actual.evolves_to?.[0] || null;
    }

    if (encontrado) {
      const index = cadena.findIndex(item => item.id === parseInt(pokemonId.toString(), 10));
      
      for (let i = index + 1; i < cadena.length; i++) {
        const item = cadena[i];
        evoluciones.push({ id: item.id, nombre: capitalizar(item.node.species.name) });
      }
    }

    pokemon.evolucionesFuturas = evoluciones;
    return pokemon;
  }

  private cargarDescripcionesHabilidades(pokemon: ModeloPokemon): Observable<ModeloPokemon> {
    if (pokemon.habilidades.length === 0) return of(pokemon);

    const observaciones: Observable<ModeloHabilidad>[] = pokemon.habilidades.map((hab) => {
      return this.http.get<any>(`${POKEAPI_BASE}/ability/${hab.nombreOriginal}`).pipe(
        map((abilityData: any) => {
          for (const entry of abilityData.effect_entries || []) {
            if (entry.language?.name === 'es') {
              hab.descripcion = (entry.effect || '').replace(/\n/g, ' ').replace(/\f/g, ' ');
              break;
            }
          }
          return hab;
        }),
        catchError(() => of(hab))
      );
    });

    return forkJoin(observaciones).pipe(
      map((habilidades: ModeloHabilidad[]) => {
        pokemon.habilidades = habilidades;
        return pokemon;
      })
    );
  }

  private obtenerDetalleMovimiento(nombre: string, metodo: string, nivel: number): Observable<ModeloMovimiento> {
    const moveUrl = `${POKEAPI_BASE}/move/${nombre}`;
    
    return this.http.get<any>(moveUrl).pipe(
      map((moveData: any): ModeloMovimiento => ({
        nombre: capitalizar(nombre.replace(/-/g, ' ')),
        tipo: moveData.type?.name ?? '',
        tipoEspanol: traducirTipo(moveData.type?.name ?? ''),
        poder: moveData.power,
        precision: moveData.accuracy,
        pp: moveData.pp ?? 0,
        nivel: nivel === 0 ? null : nivel,
        descripcion: this.obtenerDescripcionMovimiento(moveData),
        categoria: traducirCategoria(moveData.damage_class?.name ?? ''),
        metodo,
      })),
      catchError(() => of({
        nombre: capitalizar(nombre.replace(/-/g, ' ')),
        tipo: '',
        tipoEspanol: 'Desconocido',
        poder: null,
        precision: null,
        pp: 0,
        nivel: nivel === 0 ? null : nivel,
        descripcion: 'Sin descripción.',
        categoria: 'Estado',
        metodo,
      }))
    );
  }

  private obtenerDescripcionMovimiento(moveData: any): string {
    for (const entry of moveData.flavor_text_entries || []) {
      if (entry.language?.name === 'es') {
        return (entry.flavor_text || '').replace(/\n/g, ' ').replace(/\f/g, ' ');
      }
    }
    for (const entry of moveData.effect_entries || []) {
      if (entry.language?.name === 'es') {
        return (entry.effect || '').replace(/\n/g, ' ').replace(/\f/g, ' ');
      }
    }
    return 'Sin descripción.';
  }
}