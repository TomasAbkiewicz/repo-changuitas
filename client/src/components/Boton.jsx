// Botón con forma de píldora.
// variante: 'bosque' (por defecto), 'lima', 'rosa', 'fantasma' o 'borde'
// ancho: si es true, ocupa todo el ancho disponible
// El resto de las props (onClick, type, disabled...) se pasan tal cual al <button>.
function Boton({ variante = 'bosque', ancho = false, children, ...resto }) {
  let clases = `boton boton--${variante}`;
  if (ancho) {
    clases += ' boton--ancho';
  }

  return (
    <button className={clases} {...resto}>
      {children}
    </button>
  );
}

export default Boton;
