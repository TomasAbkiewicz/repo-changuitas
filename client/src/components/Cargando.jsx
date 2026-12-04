// Texto que se muestra mientras llegan los datos del servidor
// (así la pantalla no queda en blanco esos segundos).
function Cargando({ texto = 'Cargando…' }) {
  return <p className="cargando">{texto}</p>;
}

export default Cargando;
