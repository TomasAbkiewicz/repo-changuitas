import { useParams } from 'react-router-dom';

// Pantalla 6: Postulantes de una changa (se arma en el Sprint 4).
function Postulantes() {
  const { id } = useParams();

  return (
    <main className="contenedor">
      <p className="ceja">Pantalla 6</p>
      <h1>Postulantes de la changa #{id}</h1>
    </main>
  );
}

export default Postulantes;
