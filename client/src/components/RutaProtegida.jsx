import { Navigate, Outlet } from 'react-router-dom';
import { useSesion } from '../sesion';
import Header from './Header';
import Cargando from './Cargando';

// Envuelve las pantallas que necesitan sesión.
// Si no hay usuario logueado, manda a /ingresar.
// Si hay, muestra el Header y la pantalla que corresponda (<Outlet />).
function RutaProtegida() {
  const { usuario, cargando } = useSesion();

  // Todavía no sabemos si el token guardado sirve
  if (cargando) {
    return <Cargando />;
  }

  if (!usuario) {
    return <Navigate to="/ingresar" replace />;
  }

  return (
    <>
      <Header />
      <Outlet />
    </>
  );
}

export default RutaProtegida;
