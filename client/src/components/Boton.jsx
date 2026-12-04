// Botón con forma de píldora.
// variante: 'bosque' (por defecto), 'lima', 'rosa', 'fantasma' o 'borde'
// El resto de las props (onClick, type, disabled...) se pasan tal cual al <button>.
function Boton({ variante = 'bosque', children, ...resto }) {
  return (
    <button className={`boton boton--${variante}`} {...resto}>
      {children}
    </button>
  );
}

export default Boton;
