import { useEffect, useState } from 'react';
import { obtenerBarrios } from '../api';

// Pantalla 1: Login / Crear cuenta (se arma en el Sprint 2).
// Por ahora solo muestra los barrios que trae la API,
// que después se usan en el selector de "Crear cuenta".
function Ingresar() {
  const [barrios, setBarrios] = useState([]);
  const [error, setError] = useState('');

  // Al abrir la pantalla, pedimos los barrios al servidor
  useEffect(() => {
    obtenerBarrios()
      .then((datos) => setBarrios(datos))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="contenedor">
      <p className="ceja">Pantalla 1</p>
      <h1>Ingresar / Crear cuenta</h1>

      <div className="tarjeta">
        <h2>Barrios disponibles</h2>
        {error && <p>No se pudieron cargar los barrios: {error}</p>}
        <ul>
          {barrios.map((barrio) => (
            <li key={barrio.id}>{barrio.nombre}</li>
          ))}
        </ul>
      </div>
    </main>
  );
}

export default Ingresar;
