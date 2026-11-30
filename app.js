// Walk-Pet: validación de formularios en el navegador (demo académica).
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const tabs = document.querySelectorAll('.auth-tab');
const authScreen = document.getElementById('auth-screen');
const siteContent = document.getElementById('site-content');
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function showMessage(id, message, success = false) {
  const element = document.getElementById(id);
  element.textContent = message;
  element.classList.toggle('success', success);
}
function switchMode(mode) {
  const registering = mode === 'register';
  loginForm.classList.toggle('hidden', registering);
  registerForm.classList.toggle('hidden', !registering);
  tabs.forEach(tab => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  showMessage('login-message', '');
  showMessage('register-message', '');
}
tabs.forEach(tab => tab.addEventListener('click', () => switchMode(tab.dataset.mode)));

registerForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim().toLowerCase();
  const password = document.getElementById('register-password').value;
  const confirm = document.getElementById('register-confirm').value;
  if (name.length < 3) return showMessage('register-message', 'Escribe tu nombre (mínimo 3 caracteres).');
  if (!emailPattern.test(email)) return showMessage('register-message', 'Ingresa un correo electrónico válido.');
  if (password.length < 8) return showMessage('register-message', 'La contraseña debe tener al menos 8 caracteres.');
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return showMessage('register-message', 'Incluye al menos una letra y un número.');
  if (password !== confirm) return showMessage('register-message', 'Las contraseñas no coinciden.');
  const users = JSON.parse(localStorage.getItem('walkpet_users') || '[]');
  if (users.some(user => user.email === email)) return showMessage('register-message', 'Este correo ya está registrado. Inicia sesión.');
  users.push({ name, email, password });
  localStorage.setItem('walkpet_users', JSON.stringify(users));
  registerForm.reset();
  showMessage('register-message', '¡Cuenta creada! Ya puedes iniciar sesión.', true);
  setTimeout(() => switchMode('login'), 900);
});

loginForm.addEventListener('submit', event => {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  if (!emailPattern.test(email)) return showMessage('login-message', 'Ingresa un correo electrónico válido.');
  if (!password) return showMessage('login-message', 'Escribe tu contraseña.');
  const users = JSON.parse(localStorage.getItem('walkpet_users') || '[]');
  const user = users.find(item => item.email === email && item.password === password);
  if (!user) return showMessage('login-message', 'Correo o contraseña incorrectos. Si no tienes cuenta, regístrate.');
  sessionStorage.setItem('walkpet_session', JSON.stringify({ name: user.name, email: user.email }));
  showSite(user.name);
});

function showSite(name) {
  authScreen.classList.add('hidden');
  siteContent.classList.remove('hidden');
  document.getElementById('welcome-user').textContent = `Hola, ${name}`;
  window.scrollTo(0, 0);
}
document.getElementById('logout-button').addEventListener('click', () => {
  sessionStorage.removeItem('walkpet_session');
  siteContent.classList.add('hidden');
  authScreen.classList.remove('hidden');
  loginForm.reset();
  showMessage('login-message', '');
  switchMode('login');
  window.scrollTo(0, 0);
});

// Si la persona ya inició sesión en esta pestaña, conserva el acceso.
const currentSession = JSON.parse(sessionStorage.getItem('walkpet_session') || 'null');
if (currentSession) showSite(currentSession.name);
