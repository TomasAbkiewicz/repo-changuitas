// Fila de la tabla "Recién publicadas" (Home).
// Por ahora está vacía: se completa en el Sprint 3 con
// changa, categoría, cuándo, barrio, paga y botón Postularme.
function FilaChanga({ changuita }) {
  return (
    <tr>
      <td>{changuita.titulo}</td>
    </tr>
  );
}

export default FilaChanga;
