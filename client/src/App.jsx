import { Routes, Route } from 'react-router-dom';
import RutaProtegida from './components/RutaProtegida';
import Ingresar from './pages/Ingresar';
import Home from './pages/Home';
import Detalle from './pages/Detalle';
import Publicar from './pages/Publicar';
import Postulantes from './pages/Postulantes';
import MisChanguitas from './pages/MisChanguitas';
import Calificar from './pages/Calificar';
import PerfilPublico from './pages/PerfilPublico';
import MiPerfil from './pages/MiPerfil';

// Rutas de las 10 pantallas del Figma.
// (Las pantallas 3 y 4 comparten la ruta del detalle.)
function App() {
  return (
    <Routes>
      {/* Pública: si no iniciaste sesión, solo podés ver esta */}
      <Route path="/ingresar" element={<Ingresar />} />

      {/* Protegidas: RutaProtegida pide sesión y agrega el Header arriba */}
      <Route element={<RutaProtegida />}>
        <Route path="/" element={<Home />} />
        <Route path="/changuitas/:id" element={<Detalle />} />
        <Route path="/publicar" element={<Publicar />} />
        <Route path="/changuitas/:id/postulantes" element={<Postulantes />} />
        <Route path="/mis-changuitas" element={<MisChanguitas />} />
        <Route path="/changuitas/:id/calificar" element={<Calificar />} />
        <Route path="/usuarios/:id" element={<PerfilPublico />} />
        <Route path="/mi-perfil" element={<MiPerfil />} />
      </Route>
    </Routes>
  );
}

export default App;
