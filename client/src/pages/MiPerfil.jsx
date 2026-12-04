import { useSesion } from '../sesion';
import Boton from '../components/Boton';

// Pantalla 10: Mi perfil (se arma completa en el Sprint 5).
// Por ahora muestra los datos de la sesión y el botón "Cerrar sesión",
// que en el Figma está en el menú lateral de esta pantalla.
function MiPerfil() {
  const { usuario, cerrarSesion } = useSesion();

  return (
    <main className="contenedor">
      <p className="ceja">Pantalla 10</p>
      <h1>Mi perfil</h1>
      <p>{usuario.nombre} {usuario.apellido} · {usuario.email} · {usuario.barrio}</p>
      {/* Al cerrar sesión, RutaProtegida nos manda solo a /ingresar */}
      <Boton variante="fantasma" onClick={cerrarSesion}>Cerrar sesión</Boton>
    </main>
  );
}

export default MiPerfil;
