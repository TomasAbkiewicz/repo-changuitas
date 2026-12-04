import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  obtenerChanguita, obtenerPostulantes, postularme, retirarPostulacion, cambiarEstado,
} from '../api';
import {
  formatearPrecio, formatearFecha, formatearDiaMes, formatearHace, nombreCorto, formatearReputacion, colorDeAvatar,
} from '../formato';
import Avatar from '../components/Avatar';
import Boton from '../components/Boton';
import BotonWhatsApp from '../components/BotonWhatsApp';
import Campo from '../components/Campo';
import Cargando from '../components/Cargando';
import Estado from '../components/Estado';

// Trae la changa y, si soy el dueño y hay postulantes, también los postulantes
// (se usan para los avatares y el "último fue hace...").
async function cargarDetalle(id) {
  const changuita = await obtenerChanguita(id);
  let postulantes = [];
  if (changuita.esDuenio && changuita.cantidadPostulantes > 0) {
    postulantes = await obtenerPostulantes(id);
  }
  return { changuita, postulantes };
}

// Pantallas 3 y 4: Detalle de una changa.
// La API dice si soy el dueño (esDuenio):
//   - si NO soy el dueño → vista postulante (pantalla 3)
//   - si soy el dueño    → vista dueño (pantalla 4)
function Detalle() {
  const { id } = useParams();
  const [changuita, setChanguita] = useState(null);
  const [postulantes, setPostulantes] = useState([]);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [errorAccion, setErrorAccion] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    cargarDetalle(id)
      .then((datos) => {
        setChanguita(datos.changuita);
        setPostulantes(datos.postulantes);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  // Vuelve a pedir los datos después de postularse o retirarse
  async function recargar() {
    const datos = await cargarDetalle(id);
    setChanguita(datos.changuita);
    setPostulantes(datos.postulantes);
  }

  async function enviarPostulacion() {
    setErrorAccion('');
    setEnviando(true);
    try {
      await postularme(id, mensaje);
      setMensaje('');
      await recargar();
    } catch (err) {
      setErrorAccion(err.message);
    }
    setEnviando(false);
  }

  async function retirarme() {
    if (!window.confirm('¿Seguro que querés retirar tu postulación? No te vas a poder volver a postular.')) {
      return;
    }
    setErrorAccion('');
    setEnviando(true);
    try {
      await retirarPostulacion(changuita.miPostulacion.id);
      await recargar();
    } catch (err) {
      setErrorAccion(err.message);
    }
    setEnviando(false);
  }

  // Dueño: pasa la changa a 'realizada' o 'cancelada' (pregunta antes de hacerlo)
  async function cambiarA(nuevoEstado, pregunta) {
    if (!window.confirm(pregunta)) {
      return;
    }
    setErrorAccion('');
    setEnviando(true);
    try {
      await cambiarEstado(id, nuevoEstado);
      await recargar();
    } catch (err) {
      setErrorAccion(err.message);
    }
    setEnviando(false);
  }

  if (error) {
    return (
      <main className="contenedor detalle">
        <Link to="/" className="volver">← Volver a changas disponibles</Link>
        <p className="mensaje-error">{error}</p>
      </main>
    );
  }

  if (!changuita) {
    return <Cargando />;
  }

  const esDuenio = changuita.esDuenio;
  const estado = changuita.estado;
  const estaAbierta = estado === 'publicada' || estado === 'con_postulantes';
  const miPostulacion = changuita.miPostulacion;
  // Regla 9: se puede cancelar mientras no esté realizada, calificada o ya cancelada
  const sePuedeCancelar = estaAbierta || estado === 'asignada';
  // Califican el dueño y el ayudante elegido, una vez, cuando la changa está realizada
  const participo = esDuenio || (miPostulacion && miPostulacion.estado === 'seleccionada');
  const puedoCalificar = participo && estado === 'realizada' && !changuita.yaCalifique;
  // WhatsApp: solo entre el dueño y el ayudante elegido, con la changa asignada o realizada
  const puedoContactar = participo && (estado === 'asignada' || estado === 'realizada');

  // Texto de "Dónde": el barrio de quien publica (no calculamos cuadras)
  let donde = changuita.barrio;
  if (!esDuenio) {
    donde += changuita.esLimitrofe ? ' · limítrofe' : ' · tu barrio';
  }

  return (
    <main className="contenedor detalle">
      {esDuenio
        ? <Link to="/mis-changuitas" className="volver">← Volver a mis changas</Link>
        : <Link to="/" className="volver">← Volver a changas disponibles</Link>}

      <div className="detalle__columnas">
        {/* ---------- Columna izquierda: la changa ---------- */}
        <div className="detalle__principal">
          <div className="detalle__etiquetas">
            <span className="etiqueta-lima">{changuita.categoria}</span>
            <span className="detalle__publicada">
              Publicada por {esDuenio ? 'vos' : nombreCorto(changuita.solicitanteNombre, changuita.solicitanteApellido)} el {formatearDiaMes(changuita.creadaEl)}
            </span>
          </div>

          <h1 className="detalle__titulo">{changuita.titulo}</h1>
          <p className="detalle__descripcion">{changuita.descripcion}</p>

          <div className="detalle__datos">
            <div className="dato-crema">
              <p className="dato-crema__etiqueta">Cuándo</p>
              <p className="dato-crema__valor">{formatearFecha(changuita.fecha)}</p>
            </div>
            <div className="dato-crema">
              <p className="dato-crema__etiqueta">Dónde</p>
              <p className="dato-crema__valor">{donde}</p>
            </div>
            <div className="dato-crema">
              <p className="dato-crema__etiqueta">Categoría</p>
              <p className="dato-crema__valor">{changuita.categoria}</p>
            </div>
          </div>

          {esDuenio
            ? <ResumenPostulantes changuita={changuita} postulantes={postulantes} />
            : <TarjetaSolicitante changuita={changuita} />}
        </div>

        {/* ---------- Columna derecha: precio y acciones ---------- */}
        {esDuenio ? (
          <aside className="detalle__lateral tarjeta-precio">
            <Estado estado={changuita.estado} />
            <p className="tarjeta-precio__etiqueta">Pagás</p>
            <p className="tarjeta-precio__monto">{formatearPrecio(changuita.precio)}</p>

            {estado === 'con_postulantes' && (
              <Link to={`/changuitas/${id}/postulantes`} className="boton boton--bosque boton--ancho">
                Elegir ayudante
              </Link>
            )}

            {estado === 'asignada' && (
              <Boton
                ancho
                disabled={enviando}
                onClick={() => cambiarA('realizada', `¿${changuita.ayudanteNombre} ya terminó la changa?`)}
              >
                Marcar como realizada
              </Boton>
            )}

            {puedoCalificar && (
              <Link to={`/changuitas/${id}/calificar`} className="boton boton--lima boton--ancho">
                Calificar a {changuita.ayudanteNombre}
              </Link>
            )}

            {puedoContactar && (
              <BotonWhatsApp changuitaId={id} titulo={changuita.titulo} soyDuenio ancho />
            )}

            {sePuedeCancelar && (
              <button
                type="button"
                className="enlace tarjeta-precio__cancelar"
                disabled={enviando}
                onClick={() => cambiarA('cancelada', '¿Seguro que querés cancelar esta changa? No se puede deshacer.')}
              >
                Cancelar changa
              </button>
            )}

            <p className="tarjeta-precio__nota">{notaDelDuenio(changuita)}</p>
            {errorAccion && <p className="mensaje-error">{errorAccion}</p>}
          </aside>
        ) : (
          <aside className="detalle__lateral tarjeta-precio tarjeta-precio--lima">
            <Estado estado={changuita.estado} />
            <p className="tarjeta-precio__etiqueta">Paga</p>
            <p className="tarjeta-precio__monto">{formatearPrecio(changuita.precio)}</p>

            {/* Todavía no me postulé y la changa recibe postulaciones */}
            {!miPostulacion && estaAbierta && (
              <>
                <Campo etiqueta={`Mensaje para ${changuita.solicitanteNombre} (opcional)`} id="mensaje">
                  <textarea
                    id="mensaje"
                    rows="4"
                    maxLength="300"
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    placeholder="Contale por qué sos la persona indicada…"
                  />
                </Campo>
                <Boton ancho onClick={enviarPostulacion} disabled={enviando}>
                  {enviando ? 'Enviando…' : 'Postularme'}
                </Boton>
              </>
            )}

            {!miPostulacion && !estaAbierta && (
              <p className="aviso-postulacion">Esta changa ya no recibe postulaciones.</p>
            )}

            {/* Me había postulado, pero el dueño canceló la changa */}
            {miPostulacion && estado === 'cancelada' && (
              <div className="aviso-postulacion">
                <p className="aviso-postulacion__titulo">Se canceló la changa</p>
                <p>{changuita.solicitanteNombre} canceló esta changa.</p>
              </div>
            )}

            {/* Ya me postulé: muestro cómo está mi postulación */}
            {miPostulacion && estado !== 'cancelada' && (
              <EstadoMiPostulacion
                postulacion={miPostulacion}
                estadoChanguita={estado}
                nombreDuenio={changuita.solicitanteNombre}
                onRetirar={retirarme}
                enviando={enviando}
              />
            )}

            {puedoCalificar && (
              <Link to={`/changuitas/${id}/calificar`} className="boton boton--bosque boton--ancho">
                Calificar a {changuita.solicitanteNombre}
              </Link>
            )}

            {puedoContactar && (
              <BotonWhatsApp changuitaId={id} titulo={changuita.titulo} soyDuenio={false} ancho />
            )}
            {participo && changuita.yaCalifique && (
              <p className="tarjeta-precio__nota">Ya calificaste a {changuita.solicitanteNombre}.</p>
            )}

            {errorAccion && <p className="mensaje-error">{errorAccion}</p>}
          </aside>
        )}
      </div>
    </main>
  );
}

// Vista dueño: texto chico abajo de los botones, según en qué estado está la changa
function notaDelDuenio(changuita) {
  const ayudante = changuita.ayudanteNombre;
  if (changuita.estado === 'asignada') {
    return `Cuando ${ayudante} termine, marcala como realizada para poder calificarse.`;
  }
  if (changuita.estado === 'realizada') {
    return changuita.yaCalifique
      ? `Ya calificaste a ${ayudante}. Falta que ${ayudante} te califique a vos.`
      : `Contá cómo te fue con ${ayudante}.`;
  }
  if (changuita.estado === 'calificada') {
    return 'Changa terminada: ya se calificaron los dos.';
  }
  if (changuita.estado === 'cancelada') {
    return 'Cancelaste esta changa.';
  }
  return 'Cuando elijas a alguien, el resto de las postulaciones quedan como no seleccionadas.';
}

// Vista postulante: tarjeta con quien publicó la changa
function TarjetaSolicitante({ changuita }) {
  return (
    <div className="tarjeta-persona">
      <div className="tarjeta-persona__quien">
        <Avatar nombre={changuita.solicitanteNombre} color={colorDeAvatar(changuita.solicitanteId)} tamanio="grande" />
        <div>
          <p className="tarjeta-persona__nombre">
            {changuita.solicitanteNombre} {changuita.solicitanteApellido}
          </p>
          <p className="tarjeta-persona__detalle">
            {formatearReputacion(changuita.reputacion)}
            {changuita.cantidadCalificaciones === 1 && ' · 1 calificación'}
            {changuita.cantidadCalificaciones > 1 && ` · ${changuita.cantidadCalificaciones} calificaciones`}
            {' · '}{changuita.barrio}
          </p>
        </div>
      </div>
      <Link to={`/usuarios/${changuita.solicitanteId}`} className="boton boton--borde">Ver perfil</Link>
    </div>
  );
}

// Vista dueño: resumen de postulantes (avatares, cantidad y botón "Ver postulantes")
function ResumenPostulantes({ changuita, postulantes }) {
  const cantidad = changuita.cantidadPostulantes;

  let titulo = 'Todavía no hay postulantes';
  let detalle = 'Cuando alguien se postule, lo vas a ver acá.';
  if (changuita.ayudanteId) {
    titulo = `Elegiste a ${changuita.ayudanteNombre} ${changuita.ayudanteApellido}`;
    detalle = `Entre ${cantidad} ${cantidad === 1 ? 'postulante' : 'postulantes'}.`;
  } else if (cantidad > 0) {
    titulo = cantidad === 1 ? '1 vecino se postuló' : `${cantidad} vecinos se postularon`;
    // La lista viene ordenada de la más vieja a la más nueva: la última es la más reciente
    const ultimo = postulantes[postulantes.length - 1];
    detalle = ultimo ? `El último fue ${formatearHace(ultimo.minutosDesde)}` : '';
  }

  // Si ya elegí ayudante, solo muestro su cara; si no, hasta 4 postulantes
  let caras = postulantes.slice(0, 4);
  if (changuita.ayudanteId) {
    caras = postulantes.filter((postulante) => postulante.estado === 'seleccionada');
  }

  return (
    <div className="tarjeta-persona">
      <div className="tarjeta-persona__quien">
        {caras.length > 0 && (
          <div className="avatares">
            {caras.map((postulante) => (
              <Avatar key={postulante.id} nombre={postulante.nombre} color={colorDeAvatar(postulante.usuarioId)} />
            ))}
          </div>
        )}
        <div>
          <p className="tarjeta-persona__nombre">{titulo}</p>
          <p className="tarjeta-persona__detalle">{detalle}</p>
        </div>
      </div>
      {cantidad > 0 && (
        <Link to={`/changuitas/${changuita.id}/postulantes`} className="boton boton--borde">Ver postulantes</Link>
      )}
    </div>
  );
}

// Vista postulante: cómo está mi postulación (y botón para retirarla si sigue pendiente)
function EstadoMiPostulacion({ postulacion, estadoChanguita, nombreDuenio, onRetirar, enviando }) {
  if (postulacion.estado === 'pendiente') {
    return (
      <>
        <div className="aviso-postulacion">
          <p className="aviso-postulacion__titulo">Ya te postulaste</p>
          {postulacion.mensaje && <p className="aviso-postulacion__mensaje">“{postulacion.mensaje}”</p>}
          <p>Cuando {nombreDuenio} elija ayudante, lo vas a ver acá.</p>
        </div>
        <Boton variante="fantasma" ancho onClick={onRetirar} disabled={enviando}>
          Retirar postulación
        </Boton>
      </>
    );
  }

  const TEXTOS = {
    seleccionada: { titulo: '¡Te eligieron!', texto: `${nombreDuenio} te eligió para esta changa.` },
    no_seleccionada: { titulo: 'No te eligieron', texto: `${nombreDuenio} eligió a otro vecino para esta changa.` },
    retirada: { titulo: 'Retiraste tu postulación', texto: 'Ya no participás de esta changa.' },
  };
  const textos = TEXTOS[postulacion.estado];
  let texto = textos.texto;
  // Si me eligieron y la changa ya se hizo, lo aviso
  if (postulacion.estado === 'seleccionada' && estadoChanguita !== 'asignada') {
    texto = `${nombreDuenio} marcó la changa como realizada.`;
  }

  return (
    <div className="aviso-postulacion">
      <p className="aviso-postulacion__titulo">{textos.titulo}</p>
      <p>{texto}</p>
    </div>
  );
}

export default Detalle;
