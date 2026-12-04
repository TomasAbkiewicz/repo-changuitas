// Botón con forma de píldora.
// variante: 'bosque' (por defecto), 'lima', 'rosa', 'fantasma' o 'borde'
// ancho: si es true, ocupa todo el ancho disponible
// El resto de las props (onClick, type, disabled...) se pasan tal cual al <button>.
// Si se le pasa href, en vez de un <button> es un link <a> con el mismo aspecto
// (sirve para abrir otra página, por ejemplo WhatsApp, con target="_blank").
function Boton({ variante = 'bosque', ancho = false, children, ...resto }) {
  let clases = `boton boton--${variante}`;
  if (ancho) {
    clases += ' boton--ancho';
  }

  if (resto.href) {
    return (
      <a className={clases} {...resto}>
        {children}
      </a>
    );
  }

  return (
    <button className={clases} {...resto}>
      {children}
    </button>
  );
}

export default Boton;
