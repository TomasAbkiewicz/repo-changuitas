import { createContext, useContext, useEffect, useState } from 'react';
import { obtenerToken, guardarToken, borrarToken, obtenerMisDatos } from './api';

// La sesión (quién está logueado) se comparte con toda la app usando un "contexto".
// Así cualquier componente puede saber el usuario sin pasarlo de padre a hijo.
const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  // Si hay un token guardado, arrancamos "cargando" mientras le preguntamos
  // al servidor de quién es. Si no hay token, no hay nada que esperar.
  const [cargando, setCargando] = useState(obtenerToken() !== null);

  // Al abrir la app: si hay un token guardado, pedimos los datos del usuario.
  // Si el token venció o no sirve (401), api.js ya lo borra.
  // Si el servidor no responde, no lo borramos: así la sesión sigue cuando vuelva.
  useEffect(() => {
    if (!obtenerToken()) {
      return;
    }
    obtenerMisDatos()
      .then((datos) => setUsuario(datos))
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
  }, []);

  // Se llama después de registrarse o ingresar
  function iniciarSesion(token, datosUsuario) {
    guardarToken(token);
    setUsuario(datosUsuario);
  }

  function cerrarSesion() {
    borrarToken();
    setUsuario(null);
  }

  // Se llama después de editar Mi perfil, para que el Header y el resto vean los datos nuevos
  function actualizarUsuario(datosUsuario) {
    setUsuario(datosUsuario);
  }

  return (
    <SesionContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion, actualizarUsuario }}>
      {children}
    </SesionContext.Provider>
  );
}

// Para usar la sesión en un componente:  const { usuario } = useSesion();
// eslint-disable-next-line react/only-export-components
export function useSesion() {
  return useContext(SesionContext);
}
