import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerCategorias, obtenerChanguitas } from '../api';
import { useSesion } from '../sesion';
import { formatearPrecio, hoyComoTexto } from '../formato';
import FilaChanga from '../components/FilaChanga';
import iconoJardin from '../assets/iconos/jardin.svg';
import iconoMascotas from '../assets/iconos/mascotas.svg';
import iconoArreglos from '../assets/iconos/arreglos.svg';
import iconoMudanzas from '../assets/iconos/mudanzas.svg';
import iconoLimpieza from '../assets/iconos/limpieza.svg';
import flechaAbajo from '../assets/iconos/flecha-abajo.svg';

// Color e ícono de cada botón de categoría (como en el Figma).
// "Otros" no tiene ícono en el diseño.
const ESTILO_CATEGORIA = {
  'Jardín': { color: 'bosque', icono: iconoJardin },
  'Mascotas': { color: 'rosa', icono: iconoMascotas },
  'Arreglos': { color: 'crema', icono: iconoArreglos },
  'Mudanzas': { color: 'borde', icono: iconoMudanzas },
  'Limpieza': { color: 'borde', icono: iconoLimpieza },
  'Otros': { color: 'borde', icono: null },
};

// Pantalla 2: Home con las changas disponibles de mi barrio y los limítrofes.
function Home() {
  const { usuario } = useSesion();
  const navegar = useNavigate();

  const [categorias, setCategorias] = useState([]);
  const [todas, setTodas] = useState([]);           // todas las changas abiertas (para los datos del barrio)
  const [changuitas, setChanguitas] = useState([]); // las que se muestran en la tabla (con filtro)
  const [categoriaId, setCategoriaId] = useState(null); // null = sin filtro
  const [orden, setOrden] = useState('recientes');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Al entrar: categorías y todas las changas (sin filtro)
  useEffect(() => {
    obtenerCategorias()
      .then((datos) => setCategorias(datos))
      .catch((err) => setError(err.message));
    obtenerChanguitas()
      .then((datos) => setTodas(datos))
      .catch((err) => setError(err.message));
  }, []);

  // Cada vez que cambia la categoría elegida, pedimos la lista filtrada a la API
  useEffect(() => {
    obtenerChanguitas(categoriaId)
      .then((datos) => setChanguitas(datos))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [categoriaId]);

  // Tocar una categoría filtra; tocarla de nuevo saca el filtro
  function elegirCategoria(id) {
    if (categoriaId === id) {
      setCategoriaId(null);
    } else {
      setCategoriaId(id);
    }
  }

  // ---- Datos del barrio (se calculan con la lista completa) ----
  const abiertas = todas.length;
  const nuevasHoy = todas.filter((c) => c.creadaEl === hoyComoTexto()).length;
  let promedio = 0;
  if (abiertas > 0) {
    const suma = todas.reduce((total, c) => total + c.precio, 0);
    promedio = Math.round(suma / abiertas);
  }

  // ---- Orden de la tabla (se hace acá, sobre una copia de la lista) ----
  const ordenadas = [...changuitas];
  if (orden === 'precio') {
    ordenadas.sort((a, b) => b.precio - a.precio);
  } else if (orden === 'fecha') {
    ordenadas.sort((a, b) => a.fecha.localeCompare(b.fecha));
  }
  // 'recientes' ya viene ordenado así desde la API

  return (
    <main>
      {/* ---------- Hero lima ---------- */}
      <section className="hero">
        <div className="contenedor hero__contenido">
          <div className="hero__texto">
            <h1 className="hero__titulo">¿Qué hacemos hoy, {usuario.nombre}?</h1>

            <div className="selector-rol">
              <button type="button" className="selector-rol__opcion selector-rol__opcion--activa">
                Quiero ayudar
              </button>
              <button type="button" className="selector-rol__opcion" onClick={() => navegar('/publicar')}>
                Necesito ayuda
              </button>
            </div>

            <p className="hero__bajada">
              Estás viendo las changas que publicaron tus vecinos de {usuario.barrio} y de los barrios
              limítrofes. Elegí una, postulate y cobrá lo que ofrecen.
            </p>
          </div>

          <div className="hero__datos">
            <div className="dato dato--bosque">
              <p className="dato__numero">{abiertas}</p>
              <p>changas abiertas</p>
            </div>
            <div className="dato dato--blanco">
              <p className="dato__numero">{nuevasHoy}</p>
              <p>nuevas hoy</p>
            </div>
            <div className="dato dato--rosa dato--ancho">
              <p className="dato__numero">{abiertas > 0 ? formatearPrecio(promedio) : '—'}</p>
              <p>es lo que se paga en promedio por una changa en tu zona</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Categorías y tabla ---------- */}
      <section className="contenedor home__contenido">
        <div className={categoriaId ? 'categorias categorias--filtrando' : 'categorias'}>
          {categorias.map((categoria) => {
            const estilo = ESTILO_CATEGORIA[categoria.nombre] || { color: 'borde', icono: null };
            let clases = `categoria categoria--${estilo.color}`;
            if (categoria.id === categoriaId) {
              clases += ' categoria--activa';
            }
            return (
              <button key={categoria.id} type="button" className={clases} onClick={() => elegirCategoria(categoria.id)}>
                {estilo.icono && <img src={estilo.icono} alt="" width="24" height="24" />}
                {categoria.nombre}
              </button>
            );
          })}
        </div>

        <div className="home__titulo-lista">
          <h2>Recién publicadas</h2>
          <div className="ordenar">
            <select value={orden} onChange={(e) => setOrden(e.target.value)} aria-label="Ordenar">
              <option value="recientes">Más recientes</option>
              <option value="fecha">Más próximas</option>
              <option value="precio">Mejor pagas</option>
            </select>
            <img src={flechaAbajo} alt="" width="16" height="16" />
          </div>
        </div>

        {error && <p className="mensaje-error">{error}</p>}

        <div className="tabla-changas">
          <div className="tabla-changas__contenido">
            <div className="tabla-changas__encabezado">
              <p>Changa</p>
              <p>Categoría</p>
              <p>Cuándo</p>
              <p>Barrio</p>
              <p>Paga</p>
            </div>

            {cargando && <p className="tabla-changas__vacia">Cargando changas…</p>}

            {ordenadas.map((changuita) => (
              <FilaChanga key={changuita.id} changuita={changuita} />
            ))}

            {!cargando && ordenadas.length === 0 && (
              <p className="tabla-changas__vacia">
                {categoriaId
                  ? 'No hay changas abiertas de esta categoría en tu zona.'
                  : 'Todavía no hay changas abiertas en tu zona.'}
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
