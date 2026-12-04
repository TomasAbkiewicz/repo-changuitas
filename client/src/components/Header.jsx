import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSesion } from '../sesion';
import LogoHeader from './LogoHeader';

// Barra superior para el usuario logueado (componente "Header" del Figma).
function Header() {
  const { usuario } = useSesion();
  const { pathname } = useLocation();

  // NavLink le pone la clase "activo" al link de la pantalla actual (se ve en lima)
  const claseLink = ({ isActive }) => (isActive ? 'header__link header__link--activo' : 'header__link');

  // Como en el Figma: "Postulantes" y "Calificar" son parte de Mis changas
  const enMisChangas = pathname.endsWith('/postulantes') || pathname.endsWith('/calificar');
  const claseMisChangas = ({ isActive }) => claseLink({ isActive: isActive || enMisChangas });

  return (
    <header className="header">
      <div className="contenedor header__contenido">
        <Link to="/" className="header__logo">
          <LogoHeader />
        </Link>

        <nav className="header__navegacion">
          <NavLink to="/" end className={claseLink}>Changas disponibles</NavLink>
          <NavLink to="/mis-changuitas" className={claseMisChangas}>Mis changas</NavLink>
        </nav>

        <div className="header__acciones">
          <Link to="/publicar" className="boton boton--rosa">Publicar changa</Link>
          {/* Avatar con la inicial del nombre: lleva a Mi perfil */}
          <Link to="/mi-perfil" className="avatar" title="Mi perfil">
            {usuario.nombre.charAt(0).toUpperCase()}
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;
