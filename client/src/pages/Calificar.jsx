import { useParams } from 'react-router-dom';

// Pantalla 8: Calificar (se arma en el Sprint 5).
function Calificar() {
  const { id } = useParams();

  return (
    <main className="contenedor">
      <p className="ceja">Pantalla 8</p>
      <h1>Calificar la changa #{id}</h1>
    </main>
  );
}

export default Calificar;
