document.getElementById('loginBtn').addEventListener('click', async () => {
  const usuario = document.getElementById('usuario').value;
  const contrasena = document.getElementById('contrasena').value;

  const respuesta = await fetch('http://localhost:3000/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, contrasena })
  });

  const data = await respuesta.json();
  const mensaje = document.getElementById('mensaje');

  if (data.success) { // <-- Cambiado de exito a success
    mensaje.style.color = 'green';
    mensaje.textContent = 'Inicio de sesión exitoso';
    setTimeout(() => window.location.href = 'dashboard.html', 1000);
  } else {
    mensaje.style.color = 'red';
    mensaje.textContent = data.message || 'Usuario o contraseña incorrectos';
  }
});

