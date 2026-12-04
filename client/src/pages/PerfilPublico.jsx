import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obtenerPerfil } from '../api';
import {
  formatearPrecio, formatearFecha, formatearMesAnio, formatearMesCorto, formatearPuntaje, nombreCorto, colorDeAvatar,
} from '../formato';
import Avatar from '../components/Avatar';
import Cargando from '../components/Cargando';
import estrellaLlena from '../assets/iconos/estrella-llena.svg';
import estrellaVacia from '../assets/iconos/estrella-vacia.svg';

// Pantalla 9: Perfil público de un usuario.
// Banda verde con nombre y reputación, 3 métricas, comentarios y changas abiertas.
function PerfilPublico() {
  const { id } = useParams();
  const [perfil, setPerfil] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerPerfil(id)
      .then(setPerfil)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <main className="contenedor perfil__error">
        <p className="mensaje-error">{error}</p>
      </main>
    );
  }

  if (!perfil) {
    return <Cargando />;
  }

  const tieneCalificaciones = perfil.reputacion !== null;

  return (
    <main className="perfil">
      {/* ---------- Banda verde ---------- */}
      <section className="perfil__banda">
        <div className="contenedor perfil__banda-contenido">
          <div className="perfil__quien">
            <Avatar nombre={perfil.nombre} color={colorDeAvatar(perfil.id)} tamanio="gigante" />
            <div>
              <h1 className="perfil__nombre">{nombreCorto(perfil.nombre, perfil.apellido)}</h1>
              <p className="perfil__barrio">
                {perfil.barrio} · En Changuitas desde {formatearMesAnio(perfil.desde)}
              </p>
            </div>
          </div>

          <div className="perfil__reputacion">
            <div>
              {tieneCalificaciones && <Estrellas puntaje={perfil.reputacion} clase="estrellas-chicas--banda" />}
              <p className="perfil__cantidad">
                {tieneCalificaciones
                  ? `de ${perfil.cantidadCalificaciones} ${perfil.cantidadCalificaciones === 1 ? 'calificación' : 'calificaciones'}`
                  : 'Todavía sin calificaciones'}
              </p>
            </div>
            {tieneCalificaciones && <p className="perfil__numero">{formatearPuntaje(perfil.reputacion)}</p>}
          </div>
        </div>
      </section>

      <div className="contenedor">
        {/* ---------- Métricas (se montan sobre la banda) ---------- */}
        <div className="metricas">
          <div className="metrica metrica--lima">
            <p className="metrica__numero">{perfil.changasPublicadas}</p>
            <p>changas publicadas</p>
          </div>
          <div className="metrica metrica--rosa">
            <p className="metrica__numero">{perfil.changasHechas}</p>
            <p>changas hechas para otros</p>
          </div>
          <div className="metrica metrica--blanco">
            <p className="metrica__numero">{perfil.cantidadComentarios}</p>
            <p>comentarios de vecinos</p>
          </div>
        </div>

        <div className="perfil__columnas">
          {/* ---------- Comentarios ---------- */}
          <section className="perfil__comentarios">
            <h2 className="perfil__subtitulo">Lo que dicen los vecinos</h2>
            {perfil.comentarios.length === 0 && (
              <p className="perfil__vacio">Todavía no hay comentarios.</p>
            )}
            {perfil.comentarios.map((comentario) => (
              <article key={comentario.id} className="comentario">
                <div className="comentario__cabecera">
                  <p className="comentario__autor">{nombreCorto(comentario.autorNombre, comentario.autorApellido)}</p>
                  <Estrellas puntaje={comentario.puntaje} />
                </div>
                <p className="comentario__texto">{comentario.comentario}</p>
                <p className="comentario__changa">{comentario.changa} · {formatearMesCorto(comentario.mes)}</p>
              </article>
            ))}
          </section>

          {/* ---------- Changas abiertas ---------- */}
          <section className="perfil__abiertas">
            <h2 className="perfil__subtitulo">Changas abiertas</h2>
            {perfil.changasAbiertas.length === 0 && (
              <p className="perfil__vacio">
                {perfil.esMiPerfil ? 'No tenés changas abiertas.' : 'No tiene changas abiertas en tu zona.'}
              </p>
            )}
            {perfil.changasAbiertas.map((changa) => (
              <article key={changa.id} className="changa-abierta">
                <p className="ceja ceja--bosque">{changa.categoria} · {formatearFecha(changa.fecha)}</p>
                <p className="changa-abierta__titulo">{changa.titulo}</p>
                <p className="changa-abierta__paga">Paga</p>
                <p className="changa-abierta__precio">{formatearPrecio(changa.precio)}</p>
                <Link to={`/changuitas/${changa.id}`} className="boton boton--bosque boton--ancho">
                  {perfil.esMiPerfil ? 'Ver changa' : 'Ver y postularme'}
                </Link>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}

// 5 estrellas chiquitas: llenas hasta el puntaje (redondeado) y vacías el resto
function Estrellas({ puntaje, clase = '' }) {
  const llenas = Math.round(puntaje);
  return (
    <div className={`estrellas-chicas ${clase}`} aria-label={`${puntaje} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((numero) => (
        <img key={numero} src={numero <= llenas ? estrellaLlena : estrellaVacia} alt="" />
      ))}
    </div>
  );
}

export default PerfilPublico;
