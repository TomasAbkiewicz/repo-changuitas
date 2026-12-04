// Etiqueta de color que muestra el estado de una changa (o de una postulación).
// Recibe el estado como viene de la base (ej: 'con_postulantes').
const TEXTOS = {
  // Estados de una changa
  publicada: 'Publicada',
  con_postulantes: 'Con postulantes',
  asignada: 'Asignada',
  realizada: 'Realizada',
  calificada: 'Calificada',
  cancelada: 'Cancelada',
  // Estados de una postulación (se usan en "Mis changas → Me postulé")
  pendiente: 'Postulado',
  no_seleccionada: 'No seleccionada',
  retirada: 'Retirada',
};

function Estado({ estado }) {
  return <span className={`estado estado--${estado}`}>{TEXTOS[estado]}</span>;
}

export default Estado;
