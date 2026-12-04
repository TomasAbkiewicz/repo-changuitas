import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerMisChanguitas, cambiarEstado } from '../api';
import { useSesion } from '../sesion';
import { formatearPrecio, formatearFecha, nombreCorto } from '../formato';
import Boton from '../components/Boton';
import BotonWhatsApp from '../components/BotonWhatsApp';
import Cargando from '../components/Cargando';
import Estado from '../components/Estado';

// Trae las dos listas juntas (así las pestañas ya muestran cuántas hay en cada una)
async function cargarListas() {
  const [publicadas, postulaciones] = await Promise.all([
    obtenerMisChanguitas('publicadas'),
    obtenerMisChanguitas('postulaciones'),
  ]);
  return { publicadas, postulaciones };
}

// Qué estado mostramos en la fila.
// En "Me postulé": si no me eligieron, importa cómo quedó MI postulación;
// si me eligieron (o la cancelaron), importa cómo sigue la changa.
function estadoParaMostrar(changa, pestania) {
  if (pestania === 'publicadas' || changa.estado === 'cancelada' || changa.estadoPostulacion === 'seleccionada') {
    return changa.estado;
  }
  return changa.estadoPostulacion;
}

// WhatsApp: solo con la changa asignada o realizada, y solo si la publiqué yo
// o si me eligieron a mí como ayudante
function puedoContactar(changa, pestania) {
  const estadoOk = changa.estado === 'asignada' || changa.estado === 'realizada';
  const participo = pestania === 'publicadas' || changa.estadoPostulacion === 'seleccionada';
  return estadoOk && participo;
}

// Terminadas: las que ya no tienen nada pendiente
const ESTADOS_TERMINADOS = ['calificada', 'cancelada', 'no_seleccionada', 'retirada'];

// Pantalla 7: Mis changas. Pestañas Publiqué / Me postulé, filtros y tabla con una acción por fila.
function MisChanguitas() {
  const { usuario } = useSesion();
  const [listas, setListas] = useState(null);
  const [pestania, setPestania] = useState('publicadas');
  const [filtro, setFiltro] = useState('todas');
  const [error, setError] = useState('');

  useEffect(() => {
    cargarListas()
      .then(setListas)
      .catch((err) => setError(err.message));
  }, []);

  // Botón "Marcar realizada" de la tabla
  async function marcarRealizada(changa) {
    if (!window.confirm(`¿${changa.otroNombre} ya terminó "${changa.titulo}"?`)) {
      return;
    }
    setError('');
    try {
      await cambiarEstado(changa.id, 'realizada');
      setListas(await cargarListas());
    } catch (err) {
      setError(err.message);
    }
  }

  if (!listas) {
    return (
      <main className="contenedor mis-changas">
        <h1 className="mis-changas__titulo">Mis changas</h1>
        {error ? <p className="mensaje-error">{error}</p> : <Cargando />}
      </main>
    );
  }

  // Filtramos la lista de la pestaña activa
  const filas = listas[pestania].filter((changa) => {
    const terminada = ESTADOS_TERMINADOS.includes(estadoParaMostrar(changa, pestania));
    if (filtro === 'activas') return !terminada;
    if (filtro === 'terminadas') return terminada;
    return true;
  });

  const claseFiltro = (nombre) => (filtro === nombre ? 'filtro filtro--activo' : 'filtro');

  return (
    <main className="contenedor mis-changas">
      <h1 className="mis-changas__titulo">Mis changas</h1>

      <div className="mis-changas__controles">
        <div className="pestanias pestanias--bosque">
          <button
            type="button"
            className={pestania === 'publicadas' ? 'pestanias__opcion pestanias__opcion--activa' : 'pestanias__opcion'}
            onClick={() => setPestania('publicadas')}
          >
            Publiqué ({listas.publicadas.length})
          </button>
          <button
            type="button"
            className={pestania === 'postulaciones' ? 'pestanias__opcion pestanias__opcion--activa' : 'pestanias__opcion'}
            onClick={() => setPestania('postulaciones')}
          >
            Me postulé ({listas.postulaciones.length})
          </button>
        </div>

        <div className="filtros">
          <button type="button" className={claseFiltro('todas')} onClick={() => setFiltro('todas')}>Todas</button>
          <button type="button" className={claseFiltro('activas')} onClick={() => setFiltro('activas')}>Activas</button>
          <button type="button" className={claseFiltro('terminadas')} onClick={() => setFiltro('terminadas')}>Terminadas</button>
        </div>
      </div>

      {error && <p className="mensaje-error">{error}</p>}

      <div className="tabla-changas">
        <div className="tabla-mis-changas">
          <div className="tabla-changas__encabezado fila-mi-changa">
            <span>Changa</span>
            <span>Estado</span>
            <span>{pestania === 'publicadas' ? 'Pagás' : 'Paga'}</span>
            <span></span>
          </div>

          {filas.length === 0 && <ListaVacia pestania={pestania} filtro={filtro} />}

          {filas.map((changa) => {
            const estado = estadoParaMostrar(changa, pestania);
            return (
              <div key={changa.id} className="fila-mi-changa">
                <div>
                  <p className="fila-mi-changa__titulo">{changa.titulo}</p>
                  <p className="fila-mi-changa__detalle">{textoDetalle(changa, pestania)}</p>
                </div>
                <div><Estado estado={estado} /></div>
                <p className={estado === 'cancelada' ? 'fila-mi-changa__precio fila-mi-changa__precio--apagado' : 'fila-mi-changa__precio'}>
                  {formatearPrecio(changa.precio)}
                </p>
                <div className="fila-mi-changa__accion">
                  <Accion changa={changa} pestania={pestania} miId={usuario.id} onMarcarRealizada={marcarRealizada} />
                  {puedoContactar(changa, pestania) && (
                    <BotonWhatsApp changuitaId={changa.id} titulo={changa.titulo} soyDuenio={pestania === 'publicadas'} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

// Mensaje cuando la tabla no tiene filas (con un botón para empezar, si no hay ninguna)
function ListaVacia({ pestania, filtro }) {
  if (filtro === 'activas') {
    return <p className="tabla-changas__vacia">No tenés changas activas.</p>;
  }
  if (filtro === 'terminadas') {
    return <p className="tabla-changas__vacia">Todavía no tenés changas terminadas.</p>;
  }
  if (pestania === 'publicadas') {
    return (
      <div className="tabla-changas__vacia">
        <p>Todavía no publicaste ninguna changa.</p>
        <Link to="/publicar" className="boton boton--rosa">Publicar changa</Link>
      </div>
    );
  }
  return (
    <div className="tabla-changas__vacia">
      <p>Todavía no te postulaste a ninguna changa.</p>
      <Link to="/" className="boton boton--bosque">Ver changas disponibles</Link>
    </div>
  );
}

// Renglón gris debajo del título, según el estado
// (No guardamos la fecha en que se terminó o canceló: mostramos la fecha de la changa)
function textoDetalle(changa, pestania) {
  const fecha = formatearFecha(changa.fecha);
  const otro = changa.otroNombre ? nombreCorto(changa.otroNombre, changa.otroApellido) : '';

  if (changa.estado === 'cancelada') {
    return `Era para el ${fecha} · Cancelada`;
  }

  if (pestania === 'publicadas') {
    if (changa.estado === 'asignada') return `${fecha} · La hace ${otro}`;
    if (changa.estado === 'realizada' || changa.estado === 'calificada') {
      return `${fecha} · La hizo ${otro}`;
    }
    const cantidad = changa.cantidadPostulantes;
    return `${fecha} · ${cantidad === 1 ? '1 postulante' : `${cantidad} postulantes`}`;
  }

  // Me postulé
  if (changa.estadoPostulacion === 'seleccionada') {
    if (changa.estado === 'asignada') return `${fecha} · Te eligió ${otro}`;
    return `${fecha} · La hiciste para ${otro}`;
  }
  return `${fecha} · Publicada por ${otro}`;
}

// Botón de la última columna: depende del estado de la changa
function Accion({ changa, pestania, miId, onMarcarRealizada }) {
  const verChanga = <Link to={`/changuitas/${changa.id}`} className="boton boton--borde">Ver changa</Link>;

  if (changa.estado === 'cancelada') {
    return null;
  }

  // Me postulé pero no me eligieron (o me retiré): solo puedo mirar la changa
  if (pestania === 'postulaciones' && changa.estadoPostulacion !== 'seleccionada') {
    return verChanga;
  }

  // Cuando ya se calificaron los dos: lo que dijeron de mí aparece en mi perfil público
  if (changa.estado === 'calificada') {
    return <Link to={`/usuarios/${miId}`} className="boton boton--borde">Ver calificación</Link>;
  }

  // Me falta calificar a la otra persona
  if (changa.estado === 'realizada' && !changa.yaCalifique) {
    return (
      <Link to={`/changuitas/${changa.id}/calificar`} className="boton boton--lima">
        Calificar a {changa.otroNombre}
      </Link>
    );
  }

  if (pestania === 'publicadas') {
    if (changa.estado === 'con_postulantes') {
      return <Link to={`/changuitas/${changa.id}/postulantes`} className="boton boton--bosque">Ver postulantes</Link>;
    }
    if (changa.estado === 'asignada') {
      return <Boton onClick={() => onMarcarRealizada(changa)}>Marcar realizada</Boton>;
    }
  }

  return verChanga;
}

export default MisChanguitas;
