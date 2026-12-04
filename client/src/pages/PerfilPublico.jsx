import { useParams } from 'react-router-dom';

// Pantalla 9: Perfil público de un usuario (se arma en el Sprint 5).
function PerfilPublico() {
  const { id } = useParams();

  return (
    <main className="contenedor">
      <p className="ceja">Pantalla 9</p>
      <h1>Perfil del usuario #{id}</h1>
    </main>
  );
}

export default PerfilPublico;
