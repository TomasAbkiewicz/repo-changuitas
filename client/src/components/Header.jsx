import { Link } from 'react-router-dom';

// Barra superior verde con el logo.
// En el Sprint 2 se agregan el menú y los datos de la sesión.
function Header() {
  return (
    <header className="header">
      <div className="contenedor header__contenido">
        <Link to="/" className="header__logo">changuitas</Link>
      </div>
    </header>
  );
}

export default Header;
