// ============================================================
// App.jsx — Mis Películas Favoritas
// Taller Práctico React Fundamentos
// Conceptos: Componentes, Props, useState, useEffect, map()
// ============================================================

import { useState, useEffect } from 'react';
// useState: maneja estados reactivos dentro de los componentes
// useEffect: ejecuta efectos secundarios (ej: llamadas a API al montar el componente)

// ── API Key de OMDB (Open Movie Database) ──────────────────
// Permite buscar posters de películas por título de forma gratuita
// Registro gratuito en: https://www.omdbapi.com/apikey.aspx
const API_KEY = 'cf1da952';

// ============================================================
// COMPONENTE: Pelicula
// Responsabilidad: mostrar una tarjeta individual de película
// Props recibidas:
//   - titulo (string): nombre de la película
//   - poster (string | null): URL del poster obtenida desde OMDB
// ============================================================
function Pelicula({ titulo, poster }) {

  // Estado local: controla si la película fue marcada como favorita
  // Valor inicial: false (no favorita)
  const [esFavorita, setEsFavorita] = useState(false);

  return (
    // Contenedor principal de la tarjeta
    // Al hacer clic, alterna el estado esFavorita entre true/false
    <div
      onClick={() => setEsFavorita(!esFavorita)}
      style={{
        border: '5px solid gray',
        padding: '10px',
        cursor: 'pointer',
        // Cambia el fondo según si es favorita o no
        backgroundColor: esFavorita ? '#00272a' : 'transparent',
        fontWeight: esFavorita ? 'bold' : 'normal',
        display: 'flex',
        flexDirection: 'column', // Poster arriba, título abajo
        alignItems: 'center',
        gap: '8px',
        borderRadius: '8px'
      }}
    >
      {/* Renderizado condicional del poster:
          - Si existe el poster Y no es 'N/A' (respuesta de OMDB cuando no encuentra imagen) → muestra la imagen
          - Si no hay poster → muestra un placeholder gris con texto "Sin imagen" */}
      {poster && poster !== 'N/A' ? (
        <img
          src={poster}
          alt={titulo}
          style={{ width: '100%', height: '400px', objectFit: 'cover', borderRadius: '6px' }}
        />
      ) : (
        <div style={{
          width: '100%', height: '220px', background: '#444',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '12px', color: '#aaa', borderRadius: '6px'
        }}>
          Sin imagen
        </div>
      )}

      {/* Título de la película + estrella si es favorita */}
      <p style={{ margin: 0, textAlign: 'center' }}>
        {titulo} {esFavorita ? '⭐' : ''}
      </p>
    </div>
  );
}

// ============================================================
// COMPONENTE PRINCIPAL: App
// Responsabilidad: manejar el estado global de la lista,
// buscar posters y renderizar la cuadrícula de películas
// ============================================================
function App() {

  // Estado global: array de objetos con titulo y poster de cada película
  // Se inicializa con películas predefinidas sin poster (poster: null)
  // Los posters se cargan automáticamente en el useEffect al montar la app
  const [peliculas, setPeliculas] = useState([
    { titulo: 'Saving Private Ryan', poster: null },
    { titulo: 'The Others', poster: null },
    { titulo: 'Interstellar', poster: null },
  ]);

  // Estado para el input controlado: almacena el texto escrito por el usuario
  const [nuevaPelicula, setNuevaPelicula] = useState('');

  // ── FUNCIÓN: buscarPoster ─────────────────────────────────
  // Consulta la API de OMDB con el título de la película
  // Retorna la URL del poster si existe, o null si no encuentra resultado
  async function buscarPoster(titulo) {
    try {
      // encodeURIComponent convierte caracteres especiales para la URL (ej: espacios → %20)
      const res = await fetch(`https://www.omdbapi.com/?t=${encodeURIComponent(titulo)}&apikey=${API_KEY}`);
      const data = await res.json();
      return data.Poster || null; // OMDB devuelve "N/A" si no hay poster, o null si falla
    } catch {
      return null; // Si hay error de red, retorna null (se mostrará placeholder)
    }
  }

  // ── FUNCIÓN: agregarPelicula ──────────────────────────────
  // Agrega una nueva película a la lista con su poster buscado automáticamente
  async function agregarPelicula() {
    // Validación: no agregar si el input está vacío o solo tiene espacios
    if (nuevaPelicula.trim() === '') return;

    // Busca el poster en OMDB antes de agregar la película
    const poster = await buscarPoster(nuevaPelicula);

    // Agrega el nuevo objeto al final del array usando spread operator
    setPeliculas([...peliculas, { titulo: nuevaPelicula, poster }]);

    // Limpia el input después de agregar
    setNuevaPelicula('');
  }

  // ── EFECTO: cargar posters iniciales ─────────────────────
  // useEffect con array vacío [] se ejecuta UNA SOLA VEZ al montar el componente
  // Recorre las películas iniciales y busca su poster en OMDB de forma asíncrona
  useEffect(() => {
    peliculas.forEach(async (p, i) => {
      const poster = await buscarPoster(p.titulo);

      // Actualiza solo la película correspondiente en el array (por índice)
      // usando la forma funcional de setPeliculas para evitar estados obsoletos
      setPeliculas(prev =>
        prev.map((item, idx) => idx === i ? { ...item, poster } : item)
      );
    });
  }, []); // [] = solo se ejecuta al montar, no en cada re-render

  // ── RENDER ───────────────────────────────────────────────
  return (
    <div>
      <h1>Mis Películas Favoritas</h1>

      {/* Sección de input controlado para agregar nuevas películas */}
      <div style={{ display: 'flex', gap: '8px', margin: '10px 5px' }}>
        <input
          type="text"
          value={nuevaPelicula}                              // Input controlado: ligado al estado
          onChange={(e) => setNuevaPelicula(e.target.value)} // Actualiza el estado en cada tecla
          placeholder="Nueva película..."
          style={{ flex: 1, padding: '8px' }}
        />
        <button onClick={agregarPelicula} style={{ padding: '8px 16px' }}>
          Agregar
        </button>
      </div>

      {/* Cuadrícula de 5 columnas para mostrar las tarjetas de películas
          gridTemplateColumns: 'repeat(5, 1fr)' divide el espacio en 5 columnas iguales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', margin: '10px 5px' }}>
        {/* map() recorre el array de películas y renderiza un componente Pelicula por cada una
            key={indice} es requerido por React para identificar elementos en listas */}
        {peliculas.map((pelicula, indice) => (
          <Pelicula key={indice} titulo={pelicula.titulo} poster={pelicula.poster} />
        ))}
      </div>
    </div>
  );
}

export default App;