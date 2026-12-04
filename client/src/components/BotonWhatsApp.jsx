import { useEffect, useState } from 'react';
import { obtenerContacto } from '../api';
import { useSesion } from '../sesion';
import Boton from './Boton';

// Botón "Hablar por WhatsApp": abre un chat con la otra parte de la changa.
// Al aparecer, le pide a la API el nombre y el teléfono del otro
// (GET /changuitas/:id/contacto) y arma el link https://wa.me/<telefono>?text=<mensaje>.
// Solo se muestra cuando la changa está asignada o realizada (si no, la API responde 422).
// soyDuenio: true si lo ve el dueño (habla con el ayudante), false si lo ve el ayudante.
function BotonWhatsApp({ changuitaId, titulo, soyDuenio, ancho = false }) {
  const { usuario } = useSesion();
  const [contacto, setContacto] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerContacto(changuitaId)
      .then(setContacto)
      .catch((err) => setError(err.message));
  }, [changuitaId]);

  if (error) {
    return <p className="mensaje-error">{error}</p>;
  }

  // Mientras llega el teléfono, el botón aparece apagado
  if (!contacto) {
    return <Boton ancho={ancho} disabled>Hablar por WhatsApp</Boton>;
  }

  let mensaje;
  if (soyDuenio) {
    mensaje = `Hola ${contacto.nombre}, te elegí para la changa "${titulo}" en Changuitas. ¿Coordinamos?`;
  } else {
    mensaje = `Hola ${contacto.nombre}, soy ${usuario.nombre}, me elegiste para la changa "${titulo}" en Changuitas. ¿Coordinamos?`;
  }

  // encodeURIComponent convierte espacios, comillas, tildes y signos (¿ ?)
  // a un formato que puede viajar dentro de una URL
  const link = `https://wa.me/${contacto.telefono}?text=${encodeURIComponent(mensaje)}`;

  // target="_blank" lo abre en una pestaña nueva.
  // rel="noopener" hace que esa pestaña no pueda tocar la nuestra.
  return (
    <Boton href={link} target="_blank" rel="noopener" ancho={ancho}>
      Hablar por WhatsApp
    </Boton>
  );
}

export default BotonWhatsApp;
