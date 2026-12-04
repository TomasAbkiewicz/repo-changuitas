// Logo horizontal de Changuitas para fondo oscuro (el del Header).
// Es el SVG del archivo "changuitas-logo-horizontal-fondo-oscuro.svg" escrito directo en JSX.
// Va "adentro" de la página (y no como <img>) para que el texto use la fuente
// Plus Jakarta Sans que carga la página: dentro de un <img> el SVG no puede usarla.
// El tamaño se controla con CSS (.header__logo svg).
function LogoHeader() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 96" role="img" aria-label="Changuitas">
      <g transform="translate(8 8) scale(1.25)">
        {/* Globo lima con el tilde */}
        <path d="M30 3h24a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8h-2v8l-9-8H30a8 8 0 0 1-8-8V11a8 8 0 0 1 8-8z" fill="#E2F64B" />
        <path d="M36 13.5l5 5 9-9.5" fill="none" stroke="#004225" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Globo rosa con el "?" */}
        <path d="M10 22h26a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H20l-10 8v-8a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8z" fill="#F8B8EC" />
        <text x="23" y="46" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="22" fill="#004225">?</text>
      </g>
      <text x="102" y="66" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="52" letterSpacing="-1.5" fill="#FFFFFF">
        changuitas
      </text>
    </svg>
  );
}

export default LogoHeader;
