# 🔴 Pokédex Pro Wiki - Frontend Only

Pokédex Pro es una enciclopedia Pokémon de alto rendimiento y diseño premium (*Dark Mode / Glassmorphism*), diseñada para ofrecer una experiencia de usuario fluida y datos de combate precisos. 

**Versión actual:** Frontend-only con integración directa a PokéAPI (sin backend).

---

## 🏗️ Arquitectura y Tecnologías

El proyecto está organizado como una aplicación frontend que consume directamente la API pública de Pokémon.

### 🎨 Frontend (Diseño Premium)
- **Localización:** `/frontend`
- **Framework:** `Angular 21.2.x` (Arquitectura Zoneless)
- **Gestión de Estado:** `Angular Signals`
- **Estilos:** `Vanilla CSS` con variables CSS para temas dinámicos.
- **Diseño UI/UX:**
  - **Glassmorphism:** Paneles traslúcidos con desenfoque de fondo.
  - **Dark Mode:** Paleta de colores optimizada para legibilidad.
  - **Performance:** Carga perezosa (Lazy loading) de movimientos y optimización de imágenes.
- **Integración API:**
  - **PokéAPI Directa:** Consumo directo de `https://pokeapi.co/api/v2`
  - **Datos Locales:** Traducciones, tabla de efectividad y cálculos implementados en frontend
  - **Sin Backend:** Despliegue simplificado en Netlify/Vercel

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
- **Movimientos:** Desglose completo por Nivel, MT/MO, Huevo y Tutor.
- **Evoluciones:** Cadena evolutiva visual y detallada.
- **Generaciones:** Navegación optimizada por regiones (Kanto -> Paldea).

---

## 🛠️ Instalación y Configuración Local

### Prerrequisitos
- **Node.js 20+** (LTS recomendado para npm)
- **Angular CLI (`npm install -g @angular/cli`)**

### Pasos para Ejecutar
```powershell
cd frontend
npm install
npx ng serve --port 4200
```
Accede a la interfaz en `http://localhost:4200`

---

## 🚀 Despliegue (Production Ready)

### Frontend (Netlify / Vercel)
1. Conecta tu repositorio de GitHub
2. Selecciona el directorio `frontend` como raíz
3. Comando de construcción: `npm run build`
4. Directorio de salida: `dist/pokedex-frontend/browser`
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
