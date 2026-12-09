import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import Boton from './Boton';
import {
  formatearPrecio, formatearFecha, formatearPuntaje, nombreCorto, colorDeAvatar,
} from '../formato';

// Tarjeta de una changa para la grilla de la Home.
// Toda la tarjeta lleva al detalle: el título es un <Link> que, con CSS,
// se "estira" y tapa toda la tarjeta (.tarjeta-changa__link::after).
// El botón Postularme es OTRO link que queda por encima (z-index), así ningún
// link queda adentro de otro (eso no está permitido en HTML).
function TarjetaChanga({ changuita }) {
  const linkDetalle = `/changuitas/${changuita.id}`;

  // "Almagro" o "Caballito · limítrofe"
  let barrio = changuita.barrio;
  if (changuita.esLimitrofe) {
    barrio += ' · limítrofe';
  }

  // "★ 4,8", o "Nuevo" si todavía nadie lo calificó
  let reputacion = 'Nuevo';
  if (changuita.reputacion !== null) {
    reputacion = '★ ' + formatearPuntaje(changuita.reputacion);
  }

  const cantidad = changuita.cantidadPostulantes;

  return (
    <article className="tarjeta-changa">
      <div className="tarjeta-changa__arriba">
        <span className="etiqueta-lima">{changuita.categoria}</span>
        <span className="tarjeta-changa__fecha">{formatearFecha(changuita.fecha)}</span>
      </div>

      <h3 className="tarjeta-changa__titulo">
        <Link to={linkDetalle} className="tarjeta-changa__link">{changuita.titulo}</Link>
      </h3>

      {/* El recorte a 2 líneas con "…" lo hace el CSS (line-clamp) */}
      <p className="tarjeta-changa__descripcion">{changuita.descripcion}</p>

      <p className="tarjeta-changa__barrio">{barrio}</p>

      <div className="tarjeta-changa__persona">
        <Avatar nombre={changuita.solicitanteNombre} color={colorDeAvatar(changuita.solicitanteId)} />
        <div>
          <p className="tarjeta-changa__nombre">
            {nombreCorto(changuita.solicitanteNombre, changuita.solicitanteApellido)}
          </p>
          <p className="tarjeta-changa__reputacion">{reputacion}</p>
        </div>
      </div>

      {cantidad > 0 && (
        <p className="tarjeta-changa__postulantes">
          {cantidad === 1 ? '1 vecino se postuló' : `${cantidad} vecinos se postularon`}
        </p>
      )}

      {/* Va siempre al fondo de la tarjeta (margin-top: auto), así queda alineado en toda la fila */}
      <div className="tarjeta-changa__abajo">
        <div>
          <p className="tarjeta-changa__paga">Paga</p>
          <p className="tarjeta-changa__precio">{formatearPrecio(changuita.precio)}</p>
        </div>
        <Boton to={linkDetalle}>Postularme</Boton>
      </div>
    </article>
  );
}

export default TarjetaChanga;
