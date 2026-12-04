import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import {
  formatearPrecio, formatearFecha, nombreCorto, formatearReputacion, colorDeAvatar,
} from '../formato';

// Una fila de la tabla "Recién publicadas" (componente "Fila changa" del Figma).
// Columnas: changa (con quién la publicó), categoría, cuándo, barrio, paga y botón.
function FilaChanga({ changuita }) {
  // Donde el Figma decía "a X cuadras", va el barrio (ej: "Almagro · limítrofe")
  let barrio = changuita.barrio;
  if (changuita.esLimitrofe) {
    barrio += ' · limítrofe';
  }

  return (
    <div className="fila-changa">
      <div className="fila-changa__changa">
        <Avatar nombre={changuita.solicitanteNombre} color={colorDeAvatar(changuita.solicitanteId)} />
        <div>
          <p className="fila-changa__titulo">{changuita.titulo}</p>
          <p className="fila-changa__autor">
            {nombreCorto(changuita.solicitanteNombre, changuita.solicitanteApellido)} · {formatearReputacion(changuita.reputacion)}
          </p>
        </div>
      </div>
      <p>{changuita.categoria}</p>
      <p>{formatearFecha(changuita.fecha)}</p>
      <p>{barrio}</p>
      <p className="fila-changa__precio">{formatearPrecio(changuita.precio)}</p>
      {/* Postularse se hace desde el detalle de la changa */}
      <Link to={`/changuitas/${changuita.id}`} className="boton boton--bosque">Postularme</Link>
    </div>
  );
}

export default FilaChanga;
