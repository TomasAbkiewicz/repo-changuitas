import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obtenerChanguita, obtenerPostulantes, elegirAyudante } from '../api';
import { formatearPrecio, formatearFecha, nombreCorto, formatearReputacion, colorDeAvatar } from '../formato';
import Avatar from '../components/Avatar';
import Boton from '../components/Boton';
import Cargando from '../components/Cargando';

// Trae la changa y sus postulantes al mismo tiempo (Promise.all espera a los dos).
// Si no soy el dueño, la API de postulantes responde 403 y se muestra el error.
async function cargarDatos(id) {
  const [changuita, postulantes] = await Promise.all([obtenerChanguita(id), obtenerPostulantes(id)]);
  return { changuita, postulantes };
}

// "0" → "Todavía sin changas", "1" → "1 changa hecha", "5" → "5 changas hechas"
function textoChangasHechas(cantidad) {
  if (cantidad === 0) {
    return 'Todavía sin changas';
  }
  return cantidad === 1 ? '1 changa hecha' : `${cantidad} changas hechas`;
}

// Pantalla 6: Postulantes de una changa (solo la ve el dueño).
function Postulantes() {
  const { id } = useParams();
  const [changuita, setChanguita] = useState(null);
  const [postulantes, setPostulantes] = useState([]);
  const [error, setError] = useState('');
  const [errorAccion, setErrorAccion] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    cargarDatos(id)
      .then((datos) => {
        setChanguita(datos.changuita);
        setPostulantes(datos.postulantes);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  async function elegir(postulante) {
    const nombre = nombreCorto(postulante.nombre, postulante.apellido);
    if (!window.confirm(`¿Elegir a ${nombre}? Las demás postulaciones van a quedar como no seleccionadas.`)) {
      return;
    }
    setErrorAccion('');
    setEnviando(true);
    try {
      await elegirAyudante(id, postulante.id);
      // Volvemos a pedir todo para ver los estados nuevos
      const datos = await cargarDatos(id);
      setChanguita(datos.changuita);
      setPostulantes(datos.postulantes);
    } catch (err) {
      setErrorAccion(err.message);
    }
    setEnviando(false);
  }

  if (error) {
    return (
      <main className="contenedor detalle">
        <Link to={`/changuitas/${id}`} className="volver">← Volver a la changa</Link>
        <p className="mensaje-error">{error}</p>
      </main>
    );
  }

  if (!changuita) {
    return <Cargando />;
  }

  // Solo se puede elegir mientras la changa está "con postulantes"
  const puedeElegir = changuita.estado === 'con_postulantes';

  let aviso = 'Todavía no se postuló nadie. Cuando alguien se postule, lo vas a ver acá.';
  if (puedeElegir) {
    aviso = 'Elegí a uno solo. Cuando lo elegís, los demás quedan como no seleccionados.';
  } else if (changuita.ayudanteId) {
    aviso = `Ya elegiste a ${changuita.ayudanteNombre} ${changuita.ayudanteApellido} para esta changa.`;
  } else if (changuita.estado === 'cancelada') {
    aviso = 'Cancelaste esta changa: ya no se puede elegir ayudante.';
  }

  return (
    <main className="contenedor postulantes">
      <Link to={`/changuitas/${id}`} className="volver">← Volver a la changa</Link>

      <h1 className="postulantes__titulo">Postulantes</h1>
      <p className="postulantes__bajada">
        Para «{changuita.titulo}» · {formatearFecha(changuita.fecha)} · Pagás {formatearPrecio(changuita.precio)}
      </p>

      <p className="postulantes__aviso">{aviso}</p>
      {errorAccion && <p className="mensaje-error">{errorAccion}</p>}

      <div className="postulantes__grilla">
        {postulantes.map((postulante) => {
          let clases = 'postulante';
          if (postulante.estado === 'no_seleccionada') {
            clases += ' postulante--apagado';
          }

          return (
            <article key={postulante.id} className={clases}>
              <div className="postulante__cabecera">
                <Avatar nombre={postulante.nombre} color={colorDeAvatar(postulante.usuarioId)} tamanio="muy-grande" />
                <div className="postulante__quien">
                  <p className="postulante__nombre">{nombreCorto(postulante.nombre, postulante.apellido)}</p>
                  <p className="postulante__detalle">
                    {textoChangasHechas(postulante.changasHechas)} · {postulante.barrio}
                  </p>
                </div>
                {/* Sin calificaciones todavía → "Nuevo" (como en el Figma) */}
                {postulante.reputacion === null
                  ? <span className="pildora-reputacion pildora-reputacion--nuevo">Nuevo</span>
                  : <span className="pildora-reputacion">{formatearReputacion(postulante.reputacion)}</span>}
              </div>

              <p className="postulante__mensaje">
                {postulante.mensaje ? `“${postulante.mensaje}”` : 'No dejó mensaje.'}
              </p>

              <div className="postulante__botones">
                {postulante.estado === 'seleccionada' && <span className="estado estado--asignada">Tu ayudante</span>}
                {postulante.estado === 'no_seleccionada' && <span className="estado estado--cancelada">No seleccionada</span>}
                <Link to={`/usuarios/${postulante.usuarioId}`} className="boton boton--borde">Ver perfil</Link>
                {puedeElegir && postulante.estado === 'pendiente' && (
                  <Boton onClick={() => elegir(postulante)} disabled={enviando}>Elegir</Boton>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

export default Postulantes;
