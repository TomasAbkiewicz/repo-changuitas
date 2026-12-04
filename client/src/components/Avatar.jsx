// Círculo de color con la inicial de una persona.
// color: 'lima', 'rosa' o 'crema'
// tamanio: 'mediano' (44px), 'grande' (56px) o 'muy-grande' (64px)
function Avatar({ nombre, color = 'lima', tamanio = 'mediano' }) {
  return (
    <span className={`avatar-circulo avatar-circulo--${color} avatar-circulo--${tamanio}`}>
      {nombre.charAt(0).toUpperCase()}
    </span>
  );
}

export default Avatar;
