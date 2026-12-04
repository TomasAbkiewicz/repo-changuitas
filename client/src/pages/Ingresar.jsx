import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { obtenerBarrios, registrarse, ingresar } from '../api';
import { useSesion } from '../sesion';
import Logo from '../components/Logo';
import Campo from '../components/Campo';
import Boton from '../components/Boton';

// Pantalla 1: Login / Crear cuenta.
// Una sola pantalla con dos pestañas. Panel verde a la izquierda, formulario a la derecha.
function Ingresar() {
  const { usuario, cargando, iniciarSesion } = useSesion();
  const navegar = useNavigate();

  // Pestaña activa: 'ingresar' o 'crear'
  const [pestania, setPestania] = useState('ingresar');
  const [barrios, setBarrios] = useState([]);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Datos del formulario (los de las dos pestañas juntos)
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [password, setPassword] = useState('');
  const [barrioId, setBarrioId] = useState('');

  // Los barrios para el selector de "Crear cuenta"
  useEffect(() => {
    obtenerBarrios()
      .then((datos) => setBarrios(datos))
      .catch((err) => setError(err.message));
  }, []);

  // Si ya hay sesión, esta pantalla no tiene sentido: vamos al inicio
  if (cargando) {
    return null;
  }
  if (usuario) {
    return <Navigate to="/" replace />;
  }

  function cambiarPestania(nueva) {
    setPestania(nueva);
    setError('');
  }

  async function enviar(evento) {
    evento.preventDefault(); // que el form no recargue la página
    setError('');
    setEnviando(true);

    try {
      let respuesta;
      if (pestania === 'crear') {
        respuesta = await registrarse({ nombre, apellido, email, telefono, password, barrioId: Number(barrioId) });
      } else {
        respuesta = await ingresar(email, password);
      }
      iniciarSesion(respuesta.token, respuesta.usuario);
      navegar('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  const esCrear = pestania === 'crear';

  return (
    <main className="ingresar">
      {/* ---------- Panel verde (marca) ---------- */}
      <section className="ingresar__marca">
        <Logo />

        <div className="ingresar__mensaje">
          <p className="ceja ceja--lima">Ciudad de Buenos Aires · 48 barrios</p>
          <h1 className="ingresar__titulo-marca">
            Una mano,<br />a pocas cuadras.
          </h1>
          <p className="ingresar__bajada">
            Publicá lo que necesitás y cuánto pagás, o anotate en changas de tu barrio y sumá reputación.
          </p>
        </div>

        {/* Números de ejemplo (fijos, como en el Figma) */}
        <div className="ingresar__metricas">
          <div>
            <p className="ingresar__numero">23</p>
            <p>changas abiertas</p>
          </div>
          <div>
            <p className="ingresar__numero">4,7</p>
            <p>reputación promedio</p>
          </div>
          <div>
            <p className="ingresar__numero">112</p>
            <p>vecinos activos</p>
          </div>
        </div>
      </section>

      {/* ---------- Panel blanco (formulario) ---------- */}
      <section className="ingresar__panel-formulario">
        <form className="ingresar__formulario" onSubmit={enviar}>
          <div className="pestanias">
            <button
              type="button"
              className={esCrear ? 'pestanias__opcion' : 'pestanias__opcion pestanias__opcion--activa'}
              onClick={() => cambiarPestania('ingresar')}
            >
              Ingresar
            </button>
            <button
              type="button"
              className={esCrear ? 'pestanias__opcion pestanias__opcion--activa' : 'pestanias__opcion'}
              onClick={() => cambiarPestania('crear')}
            >
              Crear cuenta
            </button>
          </div>

          <div className="ingresar__encabezado">
            <h2>{esCrear ? 'Creá tu cuenta' : 'Ingresá a tu cuenta'}</h2>
            <p>
              {esCrear
                ? 'Solo vas a ver y publicar changas de tu barrio.'
                : 'Entrá para ver las changas de tu barrio.'}
            </p>
          </div>

          {esCrear && (
            <div className="fila-campos">
              <Campo etiqueta="Nombre" id="nombre" value={nombre}
                onChange={(e) => setNombre(e.target.value)} placeholder="Lucas" required />
              <Campo etiqueta="Apellido" id="apellido" value={apellido}
                onChange={(e) => setApellido(e.target.value)} placeholder="Fernández" required />
            </div>
          )}

          <Campo etiqueta="Email" id="email" type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="lucas@mail.com" required />

          {esCrear && (
            <Campo etiqueta="Teléfono (WhatsApp)" id="telefono" type="tel" value={telefono}
              onChange={(e) => setTelefono(e.target.value)} placeholder="11 5555-5555" required />
          )}

          <Campo etiqueta="Contraseña" id="password" type="password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={esCrear ? 'Mínimo 8 caracteres' : ''} required />

          {esCrear && (
            <Campo etiqueta="Barrio" id="barrio">
              <select id="barrio" value={barrioId} onChange={(e) => setBarrioId(e.target.value)} required>
                <option value="" disabled>Elegí tu barrio</option>
                {barrios.map((barrio) => (
                  <option key={barrio.id} value={barrio.id}>{barrio.nombre}</option>
                ))}
              </select>
            </Campo>
          )}

          {error && <p className="mensaje-error">{error}</p>}

          <Boton type="submit" ancho disabled={enviando}>
            {enviando ? 'Un momento…' : esCrear ? 'Crear cuenta' : 'Ingresar'}
          </Boton>

          <p className="ingresar__cambiar">
            {esCrear ? '¿Ya tenés cuenta? ' : '¿No tenés cuenta? '}
            <button type="button" className="enlace" onClick={() => cambiarPestania(esCrear ? 'ingresar' : 'crear')}>
              {esCrear ? 'Ingresá' : 'Creala'}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}

export default Ingresar;
