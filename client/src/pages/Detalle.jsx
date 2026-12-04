import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obtenerChanguita } from '../api';
import {
  formatearPrecio, formatearFecha, formatearDiaMes, nombreCorto, formatearReputacion, colorDeAvatar,
} from '../formato';
import Avatar from '../components/Avatar';
import Boton from '../components/Boton';
import Campo from '../components/Campo';
import Estado from '../components/Estado';

// Pantallas 3 y 4: Detalle de una changa.
// La API dice si soy el dueño (esDuenio):
//   - si NO soy el dueño → vista postulante (pantalla 3)
//   - si soy el dueño    → vista dueño (pantalla 4; sus botones se agregan en el Sprint 4)
function Detalle() {
  const { id } = useParams();
  const [changuita, setChanguita] = useState(null);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    obtenerChanguita(id)
      .then((datos) => setChanguita(datos))
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <main className="contenedor detalle">
        <Link to="/" className="volver">← Volver a changas disponibles</Link>
        <p className="mensaje-error">{error}</p>
      </main>
    );
  }

  // Todavía cargando
  if (!changuita) {
    return null;
  }

  const esDuenio = changuita.esDuenio;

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

          {esDuenio ? (
            // Dueño: resumen de postulantes ("Ver postulantes" llega en el Sprint 4)
            <div className="tarjeta-persona">
              <div>
                <p className="tarjeta-persona__nombre">
                  {changuita.cantidadPostulantes === 0
                    ? 'Todavía no hay postulantes'
                    : `${changuita.cantidadPostulantes} ${changuita.cantidadPostulantes === 1 ? 'vecino se postuló' : 'vecinos se postularon'}`}
                </p>
                <p className="tarjeta-persona__detalle">Cuando alguien se postule, lo vas a ver acá.</p>
              </div>
            </div>
          ) : (
            // Postulante: tarjeta de quien publica
            <div className="tarjeta-persona">
              <div className="tarjeta-persona__quien">
                <Avatar nombre={changuita.solicitanteNombre} color={colorDeAvatar(changuita.solicitanteId)} tamanio="grande" />
                <div>
                  <p className="tarjeta-persona__nombre">
                    {changuita.solicitanteNombre} {changuita.solicitanteApellido}
                  </p>
                  <p className="tarjeta-persona__detalle">
                    {formatearReputacion(changuita.reputacion)}
                    {changuita.cantidadCalificaciones > 0 && ` · ${changuita.cantidadCalificaciones} calificaciones`}
                    {' · '}{changuita.barrio}
                  </p>
                </div>
              </div>
              <Link to={`/usuarios/${changuita.solicitanteId}`} className="boton boton--borde">Ver perfil</Link>
            </div>
          )}
        </div>

        {/* ---------- Columna derecha: precio y acción ---------- */}
        {esDuenio ? (
          <aside className="detalle__lateral tarjeta-precio">
            <Estado estado={changuita.estado} />
            <p className="tarjeta-precio__etiqueta">Pagás</p>
            <p className="tarjeta-precio__monto">{formatearPrecio(changuita.precio)}</p>
            <p className="tarjeta-precio__nota">
              Cuando elijas a alguien, el resto de las postulaciones quedan como no seleccionadas.
            </p>
          </aside>
        ) : (
          <aside className="detalle__lateral tarjeta-precio tarjeta-precio--lima">
            <Estado estado={changuita.estado} />
            <p className="tarjeta-precio__etiqueta">Paga</p>
            <p className="tarjeta-precio__monto">{formatearPrecio(changuita.precio)}</p>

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

            {/* Postularse se conecta con la API en el Sprint 4 */}
            <Boton ancho disabled title="Disponible en el Sprint 4">Postularme</Boton>
          </aside>
        )}
      </div>
    </main>
  );
}

export default Detalle;
