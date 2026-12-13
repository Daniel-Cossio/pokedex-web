# 🔴 Pokédex Pro Wiki - Frontend Only

Pokédex Pro es una enciclopedia Pokémon de alto rendimiento con diseño minimalista (*Dark Mode / dcss-ui Monochrome*), diseñada para ofrecer una experiencia de usuario fluida y datos de combate precisos. 

**Versión actual:** Frontend-only con integración directa a PokéAPI (sin backend).

---

## 🏗️ Arquitectura y Tecnologías

El proyecto está organizado como una aplicación frontend que consume directamente la API pública de Pokémon.

### 🎨 Frontend
- **Localización:** `/frontend`
- **Framework:** `Angular 21.2.x` (Arquitectura Zoneless)
- **Gestión de Estado:** `Angular Signals`
- **Sistema de Diseño:** [dcss-ui](https://github.com/Daniel-Cossio/dcss-ui) — Design system minimalista, zero-overhead, Dark-First
  - **Tema:** Dark + Accent Monochrome
  - **Componentes:** `.dcss-card`, `.dcss-btn`, `.dcss-badge`, `.dcss-text-*`
  - **Tipografía:** Outfit (Google Fonts)
- **Integración API:**
  - **PokéAPI Directa:** Consumo directo de `https://pokeapi.co/api/v2`
  - **Datos Locales:** Traducciones, tabla de efectividad y cálculos implementados en frontend
  - **Sin Backend:** Despliegue simplificado en Netlify

---

## 🌟 Funcionalidades Principales

### 🌍 Localización Total
- **100% en Español:** Nombres, descripciones de habilidades, efectos de movimientos, tipos y categorías de búsqueda.
- **Formato Regional:** Altura en metros (m) y peso en kilogramos (kg).

### ⚔️ Inteligencia de Combate
- **Analizador de Tipos:** Cálculo dinámico de debilidades (x2, x4), resistencias (x0.5, x0.25) e inmunidades (x0).
- **Matriz Global:** Sección dedicada con una matriz interactiva de 18x18 tipos.
- **Calculador Dual:** Herramienta para combinar dos tipos y ver sus debilidades críticas combinadas.

### 📚 Base de Datos Completa
- **Movimientos:** Desglose completo por Nivel, MT/MO, Huevo y Tutor (con datos reales de la API).
- **Evoluciones:** Cadena evolutiva completa con navegación por ID.
- **Generaciones:** Navegación optimizada por regiones (Kanto → Paldea).
- **Habilidades:** Nombres, efecto y descripción en español.

---

## 🛠️ Instalación y Configuración Local

### Prerrequisitos
- **Node.js 20+** (LTS recomendado para npm)
- **Git** (para instalar dependencia dcss-ui desde GitHub)

### Pasos para Ejecutar
```bash
cd frontend
npm install
npm start
```
Accede a la interfaz en `http://localhost:4200`

> **Nota:** La dependencia `dcss-ui` se instala desde el repositorio GitHub `Daniel-Cossio/dcss-ui`.

---

## 🚀 Despliegue (Production Ready)

### Frontend (Netlify)
1. Conecta tu repositorio de GitHub
2. Selecciona el directorio `frontend` como base
3. Comando de construcción: `npm run build`
4. Directorio de publicación: `dist/pokedex-frontend/browser`
5. La aplicación consume PokéAPI directamente (sin necesidad de backend)

### Ramas del Repositorio
- **`main`:** Versión actual frontend-only (desplegada en producción)
- **`backup-version-backend-node`:** Versión anterior con backend Node.js (backup)
- **`frontend-only`:** Rama de desarrollo (sincronizada con main)

---

## 📂 Estructura del Proyecto (Referencia)

```text
/
├── frontend/
│   ├── src/app/
│   │   ├── components/
│   │   │   ├── home/                <-- Grilla de generaciones
│   │   │   ├── detail/              <-- Enciclopedia individual
│   │   │   └── types-chart/         <-- Matriz y calculadora dual
│   │   ├── data/
│   │   │   ├── traducciones.ts      <-- Traducciones de tipos y stats
│   │   │   ├── traducciones-tipos.ts
│   │   │   └── tabla-efectividad.ts <-- Tabla completa de efectividad
│   │   └── services/
│   │       └── poke.service.ts      <-- Comunicación con PokéAPI
```

---
*Este proyecto es parte de una iniciativa de enciclopedia Pokémon profesional y es de uso libre para aprendizaje.*
