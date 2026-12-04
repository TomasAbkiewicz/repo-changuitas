import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerChanguita, calificar } from '../api';
import { formatearFecha, colorDeAvatar } from '../formato';
import Avatar from '../components/Avatar';
import Boton from '../components/Boton';
import Campo from '../components/Campo';
import Cargando from '../components/Cargando';
import Estado from '../components/Estado';
import estrellaLlena from '../assets/iconos/estrella-llena.svg';
import estrellaVacia from '../assets/iconos/estrella-vacia.svg';

// Texto que aparece debajo de las estrellas (posición 0 = 1 estrella)
const ETIQUETAS = ['Mal', 'Regular', 'Bien', 'Muy bien', 'Excelente'];

// Pantalla 8: Calificar a la otra parte de una changa realizada.
function Calificar() {
  const { id } = useParams();
  const navegar = useNavigate();
  const [changuita, setChanguita] = useState(null);
  const [puntaje, setPuntaje] = useState(0); // 0 = todavía no eligió
  const [comentario, setComentario] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    obtenerChanguita(id)
      .then(setChanguita)
      .catch((err) => setError(err.message));
  }, [id]);

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await calificar(id, puntaje, comentario);
      navegar('/mis-changuitas');
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  if (!changuita) {
    return (
      <main className="calificar">
        {error ? <p className="contenedor mensaje-error">{error}</p> : <Cargando />}
      </main>
    );
  }

  // A quién califico: si soy el dueño, al ayudante; si no, al dueño
  let otro = { id: changuita.solicitanteId, nombre: changuita.solicitanteNombre };
  if (changuita.esDuenio) {
    otro = { id: changuita.ayudanteId, nombre: changuita.ayudanteNombre };
  }

  // Solo se puede calificar una changa realizada, y una sola vez
  // (si no participé, el servidor igual lo rechaza con 403)
  let motivo = '';
  if (changuita.estado !== 'realizada') {
    motivo = 'Solo se puede calificar una changa realizada.';
  } else if (changuita.yaCalifique) {
    motivo = `Ya calificaste a ${otro.nombre} por esta changa.`;
  }

  return (
    <main className="calificar">
      <form className="calificar__tarjeta" onSubmit={enviar}>
        <Estado estado={changuita.estado} />
        <Avatar nombre={otro.nombre} color={colorDeAvatar(otro.id)} tamanio="enorme" />
        <h1 className="calificar__titulo">¿Cómo te fue con {otro.nombre}?</h1>
        <p className="calificar__changa">Changa: {changuita.titulo} · {formatearFecha(changuita.fecha)}</p>

        {motivo ? (
          <>
            <p className="aviso-postulacion">{motivo}</p>
            <Link to={`/changuitas/${id}`} className="boton boton--borde">Volver a la changa</Link>
          </>
        ) : (
          <>
            {/* 5 estrellas: se pintan todas hasta la que elegiste */}
            <div className="estrellas">
              {[1, 2, 3, 4, 5].map((numero) => (
                <button
                  key={numero}
                  type="button"
                  className="estrellas__boton"
                  onClick={() => setPuntaje(numero)}
                  aria-label={`${numero} ${numero === 1 ? 'estrella' : 'estrellas'}`}
                >
                  <img src={numero <= puntaje ? estrellaLlena : estrellaVacia} alt="" />
                </button>
              ))}
            </div>
            <p className="calificar__etiqueta">{puntaje > 0 ? ETIQUETAS[puntaje - 1] : 'Elegí de 1 a 5 estrellas'}</p>

            <Campo etiqueta="Comentario (opcional)" id="comentario">
              <textarea
                id="comentario"
                rows="4"
                maxLength="300"
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                placeholder={`Contá cómo fue la changa con ${otro.nombre}…`}
              />
            </Campo>

            {error && <p className="mensaje-error">{error}</p>}

            <Boton type="submit" ancho disabled={puntaje === 0 || enviando}>
              {enviando ? 'Enviando…' : 'Enviar calificación'}
            </Boton>
            <p className="calificar__nota">
              Solo podés calificar una vez. {otro.nombre} también te va a calificar.
            </p>
          </>
        )}
      </form>
    </main>
  );
}

export default Calificar;
