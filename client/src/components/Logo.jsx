import globoVerde from '../assets/logo/globo-verde.svg';
import tilde from '../assets/logo/tilde.svg';
import globoRosa from '../assets/logo/globo-rosa.svg';

// Logo horizontal de Changuitas para fondo oscuro (del Figma):
// dos globos de diálogo (uno con un tilde y otro con un "?") y la palabra "changuitas".
// Las posiciones de cada pieza están en global.css (.logo__...).
function Logo() {
  return (
    <div className="logo">
      <img src={globoVerde} alt="" className="logo__globo-verde" />
      <img src={tilde} alt="" className="logo__tilde" />
      <img src={globoRosa} alt="" className="logo__globo-rosa" />
      <span className="logo__pregunta">?</span>
      <span className="logo__texto">changuitas</span>
    </div>
  );
}

export default Logo;
