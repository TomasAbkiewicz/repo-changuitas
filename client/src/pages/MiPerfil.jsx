import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerBarrios, actualizarMisDatos } from '../api';
import { useSesion } from '../sesion';
import Avatar from '../components/Avatar';
import Boton from '../components/Boton';
import Campo from '../components/Campo';

// Pantalla 10: Mi perfil. Menú a la izquierda y formulario con datos, barrio y contraseña.
function MiPerfil() {
  const { usuario, cerrarSesion, actualizarUsuario } = useSesion();
  const [barrios, setBarrios] = useState([]);
  // Sección marcada en el menú (los links bajan hasta esa parte del formulario)
  const [seccion, setSeccion] = useState('datos');

  // El formulario arranca con los datos de la sesión
  const [nombre, setNombre] = useState(usuario.nombre);
  const [apellido, setApellido] = useState(usuario.apellido);
  const [email, setEmail] = useState(usuario.email);
  const [telefono, setTelefono] = useState(usuario.telefono || '');
  const [barrioId, setBarrioId] = useState(String(usuario.barrioId));
  const [passwordActual, setPasswordActual] = useState('');
  const [passwordNueva, setPasswordNueva] = useState('');

  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    obtenerBarrios()
      .then(setBarrios)
      .catch((err) => setError(err.message));
  }, []);

  // "Cancelar": vuelve el formulario a como estaba guardado
  function deshacerCambios() {
    setNombre(usuario.nombre);
    setApellido(usuario.apellido);
    setEmail(usuario.email);
    setTelefono(usuario.telefono || '');
    setBarrioId(String(usuario.barrioId));
    setPasswordActual('');
    setPasswordNueva('');
    setError('');
    setExito('');
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    setExito('');
    setEnviando(true);
    try {
      const datos = { nombre, apellido, email, telefono, barrioId: Number(barrioId) };
      // La contraseña solo se manda si escribió una nueva
      if (passwordNueva) {
        datos.passwordActual = passwordActual;
        datos.passwordNueva = passwordNueva;
      }
      const usuarioNuevo = await actualizarMisDatos(datos);
      actualizarUsuario(usuarioNuevo);
      setTelefono(usuarioNuevo.telefono); // el servidor lo devuelve ya normalizado (549...)
      setPasswordActual('');
      setPasswordNueva('');
      setExito('Guardamos tus cambios.');
    } catch (err) {
      setError(err.message);
    }
    setEnviando(false);
  }

  const claseMenu = (nombreSeccion) => (seccion === nombreSeccion ? 'menu-perfil__opcion menu-perfil__opcion--activa' : 'menu-perfil__opcion');

  return (
    <main className="mi-perfil">
      <div className="contenedor">
        <h1 className="mi-perfil__titulo">Mi perfil</h1>

        <div className="mi-perfil__columnas">
          {/* ---------- Menú lateral ---------- */}
          <nav className="menu-perfil">
            <a href="#datos" className={claseMenu('datos')} onClick={() => setSeccion('datos')}>Datos personales</a>
            <a href="#barrio" className={claseMenu('barrio')} onClick={() => setSeccion('barrio')}>Barrio</a>
            <a href="#contrasenia" className={claseMenu('contrasenia')} onClick={() => setSeccion('contrasenia')}>Contraseña</a>
            <Link to={`/usuarios/${usuario.id}`} className="menu-perfil__opcion">Ver mi perfil público</Link>
            {/* Al cerrar sesión, RutaProtegida nos manda solo a /ingresar */}
            <button type="button" className="menu-perfil__opcion menu-perfil__salir" onClick={cerrarSesion}>
              Cerrar sesión
            </button>
          </nav>

          {/* ---------- Formulario ---------- */}
          <form className="mi-perfil__formulario" onSubmit={guardar}>
            <h2 id="datos" className="mi-perfil__subtitulo">Datos personales</h2>
            <Avatar nombre={usuario.nombre} color="lima" tamanio="enorme" />

            <div className="fila-campos">
              <Campo etiqueta="Nombre" id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
              <Campo etiqueta="Apellido" id="apellido" value={apellido} onChange={(e) => setApellido(e.target.value)} required />
            </div>
            <div className="fila-campos">
              <Campo etiqueta="Email" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Campo etiqueta="Teléfono (WhatsApp)" id="telefono" type="tel" value={telefono}
                onChange={(e) => setTelefono(e.target.value)} placeholder="11 5555-5555" required />
            </div>

            <div id="barrio">
              <Campo etiqueta="Barrio" id="barrioId">
                <select id="barrioId" value={barrioId} onChange={(e) => setBarrioId(e.target.value)}>
                  {barrios.map((barrio) => (
                    <option key={barrio.id} value={barrio.id}>{barrio.nombre}</option>
                  ))}
                </select>
              </Campo>
              <p className="mi-perfil__nota">Si cambiás de barrio vas a ver y publicar changas de esa zona.</p>
            </div>

            <hr className="mi-perfil__separador" />

            <h2 id="contrasenia" className="mi-perfil__subtitulo">Cambiar contraseña</h2>
            <div className="fila-campos">
              <Campo
                etiqueta="Contraseña actual"
                id="passwordActual"
                type="password"
                value={passwordActual}
                onChange={(e) => setPasswordActual(e.target.value)}
                autoComplete="current-password"
              />
              <Campo
                etiqueta="Nueva contraseña"
                id="passwordNueva"
                type="password"
                placeholder="Mínimo 8 caracteres"
                value={passwordNueva}
                onChange={(e) => setPasswordNueva(e.target.value)}
                autoComplete="new-password"
              />
            </div>

            {error && <p className="mensaje-error">{error}</p>}
            {exito && <p className="mensaje-exito">{exito}</p>}

            <div className="publicar__botones">
              <Boton type="button" variante="fantasma" onClick={deshacerCambios}>Cancelar</Boton>
              <Boton type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar cambios'}</Boton>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

export default MiPerfil;
