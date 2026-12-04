// Campo de formulario: un label arriba y un input abajo.
// Las props extra (type, value, onChange...) van directo al <input>.
// Si se le pasa algo adentro (children), por ejemplo un <select>, se usa eso en lugar del input.
function Campo({ etiqueta, id, children, ...resto }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children || <input id={id} {...resto} />}
    </div>
  );
}

export default Campo;
