import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerCategorias, publicarChanguita } from '../api';
import { useSesion } from '../sesion';
import { formatearPrecio, formatearFecha, hoyComoTexto } from '../formato';
import Campo from '../components/Campo';
import Boton from '../components/Boton';

// Pantalla 5: Publicar changa. Formulario a la izquierda y vista previa a la derecha.
function Publicar() {
  const { usuario } = useSesion();
  const navegar = useNavigate();

  const [categorias, setCategorias] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoriaId, setCategoriaId] = useState(null);
  const [fecha, setFecha] = useState('');
  const [precio, setPrecio] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    obtenerCategorias()
      .then((datos) => setCategorias(datos))
      .catch((err) => setError(err.message));
  }, []);

  async function enviar(evento) {
    evento.preventDefault();
    setError('');

    // La categoría son botones (no un input), así que la revisamos a mano
    if (!categoriaId) {
      setError('Elegí una categoría');
      return;
    }

    setEnviando(true);
    try {
      const nueva = await publicarChanguita({
        titulo, descripcion, categoriaId, fecha, precio: Number(precio),
      });
      // Vamos al detalle de la changa recién publicada
      navegar(`/changuitas/${nueva.id}`);
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  // Datos para la vista previa (se actualizan mientras escribís)
  const categoriaElegida = categorias.find((c) => c.id === categoriaId);

  return (
    <main className="publicar">
      <div className="contenedor">
        <p className="ceja ceja--bosque">Nueva changa</p>
        <h1 className="publicar__titulo">¿Qué necesitás?</h1>
        <p className="publicar__bajada">Contá qué hay que hacer y cuánto pagás. La ven solo tus vecinos.</p>

        <div className="publicar__columnas">
          {/* ---------- Formulario ---------- */}
          <form className="publicar__formulario" onSubmit={enviar}>
            <Campo etiqueta="Título" id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)}
              placeholder="Cortar el pasto del fondo" minLength="5" maxLength="80" required />

            <Campo etiqueta="Descripción" id="descripcion">
              <textarea id="descripcion" rows="4" value={descripcion} onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Contá qué hay que hacer, cuánto lleva y si tenés las herramientas…"
                minLength="10" maxLength="1000" required />
            </Campo>

            <div className="campo">
              <p className="campo__etiqueta">Categoría</p>
              <div className="pildoras">
                {categorias.map((categoria) => (
                  <button
                    key={categoria.id}
                    type="button"
                    className={categoria.id === categoriaId ? 'pildora pildora--activa' : 'pildora'}
                    onClick={() => setCategoriaId(categoria.id)}
                  >
                    {categoria.nombre}
                  </button>
                ))}
              </div>
            </div>

            <div className="fila-campos">
              <Campo etiqueta="Fecha" id="fecha" type="date" value={fecha} min={hoyComoTexto()}
                onChange={(e) => setFecha(e.target.value)} required />
              <Campo etiqueta="Cuánto pagás" id="precio">
                <div className="campo__con-prefijo">
                  <span>$</span>
                  <input id="precio" type="number" min="1" max="10000000" step="1" value={precio}
                    onChange={(e) => setPrecio(e.target.value)} placeholder="15000" required />
                </div>
              </Campo>
            </div>

            <p className="publicar__aviso">Solo la ven vecinos de {usuario.barrio} y de los barrios limítrofes.</p>

            {error && <p className="mensaje-error">{error}</p>}

            <div className="publicar__botones">
              <Boton type="button" variante="fantasma" onClick={() => navegar('/')}>Cancelar</Boton>
              <Boton type="submit" disabled={enviando}>{enviando ? 'Publicando…' : 'Publicar changa'}</Boton>
            </div>
          </form>

          {/* ---------- Vista previa y consejos ---------- */}
          <aside className="publicar__lateral">
            <p className="ceja ceja--bosque">Vista previa</p>
            <div className="vista-previa">
              <span className="etiqueta-lima">{categoriaElegida ? categoriaElegida.nombre : 'Categoría'}</span>
              <p className="vista-previa__titulo">{titulo || 'Título de tu changa'}</p>
              <p className="vista-previa__detalle">
                {fecha ? formatearFecha(fecha) : 'Fecha'} · {usuario.barrio}
              </p>
              <div className="vista-previa__pie">
                <div>
                  <p className="vista-previa__paga">Paga</p>
                  <p className="vista-previa__precio">{precio ? formatearPrecio(Number(precio)) : '$0'}</p>
                </div>
                {/* En la vista previa el botón es solo de muestra */}
                <span className="boton boton--lima">Postularme</span>
              </div>
            </div>

            <div className="consejos">
              <p className="consejos__titulo">Para que te elijan rápido</p>
              <ul>
                <li>Contá bien qué hay que hacer.</li>
                <li>Poné un precio justo para el barrio.</li>
                <li>Aclará si tenés las herramientas.</li>
                <li>Respondé rápido a los postulantes.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Publicar;
