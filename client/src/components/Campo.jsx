// Campo de formulario: un label arriba y un input abajo.
// Las props extra (type, value, onChange...) van directo al <input>.
function Campo({ etiqueta, id, ...resto }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input id={id} {...resto} />
    </div>
  );
}

export default Campo;
