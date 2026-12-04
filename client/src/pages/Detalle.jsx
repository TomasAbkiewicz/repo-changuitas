import { useParams } from 'react-router-dom';

// Pantallas 3 y 4: Detalle de una changa.
// Es una sola ruta; según si el usuario es el dueño (esDuenio, que manda la API)
// se muestra la vista postulante (Sprint 3) o la vista dueño (Sprint 4).
function Detalle() {
  const { id } = useParams();

  return (
    <main className="contenedor">
      <p className="ceja">Pantallas 3 y 4</p>
      <h1>Detalle de la changa #{id}</h1>
    </main>
  );
}

export default Detalle;
