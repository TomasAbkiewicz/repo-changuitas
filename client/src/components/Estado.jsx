// Etiqueta de color que muestra el estado de una changa.
// Recibe el estado como viene de la base (ej: 'con_postulantes').
const TEXTOS = {
  publicada: 'Publicada',
  con_postulantes: 'Con postulantes',
  asignada: 'Asignada',
  realizada: 'Realizada',
  calificada: 'Calificada',
  cancelada: 'Cancelada',
};

function Estado({ estado }) {
  return <span className={`estado estado--${estado}`}>{TEXTOS[estado]}</span>;
}

export default Estado;
