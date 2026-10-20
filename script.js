'use strict';

const ROLES = { client: 'Dueño de mascota', walker: 'Paseador' };

const PASEADORES = [
  { nombre: 'María González', icono: '🚶‍♀️', rating: 4.9, km: 0.8, horario: '08:00 - 18:00', razas: 'Golden, Labrador, Pastor Alemán' },
  
];

const MASCOTAS = [
  { nombre: 'Rocky', icono: '🐕',   km: 0.4, raza: 'Labrador', tamano: 'Grande',  dueno: 'Ana' },
   
];

const usuarios = [];

const $ = id => document.getElementById(id);

function mostrar(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('on'));
  $(id).classList.add('on');
  document.querySelectorAll('.err').forEach(e => { e.textContent = ''; });
  window.scrollTo(0, 0);
}

function iniciarFlujo(modo) {
  mostrar(modo === 'reg' ? 's-reg' : 's-login');
}

function cambiarRol() {
  const esDueno = $('r-rol').value === 'client';
  $('f-client').hidden = !esDueno;
  $('f-client').disabled = !esDueno;
  $('f-walker').hidden = esDueno;
  $('f-walker').disabled = esDueno;
  cambiarExp();
}

function cambiarExp() {
  const tiene = $('r-exp').value === 'si' && $('r-rol').value === 'walker';
  $('exp-detalle').hidden = !tiene;
  $('r-exp-txt').required = tiene;
}

function registrar(ev) {
  ev.preventDefault();
  const rol   = $('r-rol').value;
  const email = $('r-email').value.trim().toLowerCase();
  const pass  = $('r-pass').value;

  const nuevo = {
    rol, email, pass,
    nombre:    $('r-nombre').value.trim(),
    apellidos: $('r-apellidos').value.trim(),
    telefono:  $('r-tel').value.trim()
  };

  if (rol === 'client') {
    nuevo.mascota = {
      nombre: $('r-mnombre').value.trim(),
      raza:   $('r-raza').value.trim(),
      edad:   $('r-edad').value,
      notas:  $('r-notas').value.trim()
    };
  } else {
    nuevo.experiencia = $('r-exp').value === 'si'
      ? $('r-exp-txt').value.trim()
      : 'Sin experiencia previa';
  }

  if (!nuevo.nombre || !nuevo.apellidos || !nuevo.telefono || !email || pass.length < 6) {
    $('r-err').textContent = 'Completa todos los datos. La contraseña debe tener al menos 6 caracteres.';
    return;
  }

  if (usuarios.some(u => u.email === email)) {
    $('r-err').textContent = 'Ese correo ya está registrado. Inicia sesión.';
    return;
  }

  usuarios.push(nuevo);
  entrar(nuevo);
}

function login(ev) {
  ev.preventDefault();
  const email = $('l-email').value.trim().toLowerCase();
  const rol   = $('l-rol').value;

  const registrado = usuarios.find(u => u.email === email);
  if (registrado) { entrar(registrado); return; }

  const parte = email.split('@')[0] || 'Usuario';
  const invitado = {
    rol, email,
    nombre: parte.charAt(0).toUpperCase() + parte.slice(1),
    apellidos: ''
  };
  if (rol === 'client') invitado.mascota = { nombre: 'Mi mascota', raza: '' };
  else invitado.experiencia = 'Sin dato';

  entrar(invitado);
}

function entrar(usuario) {
  const esDueno = usuario.rol === 'client';
  const disponibles = esDueno ? PASEADORES : MASCOTAS;

  $('a-nombre').textContent = usuario.nombre + ' ' + (usuario.apellidos || '');
  $('a-extra').textContent = esDueno ? '🐾 ' + usuario.mascota.nombre : ROLES.walker;

  $('lista-t').textContent = esDueno ? 'Paseadores disponibles' : 'Mascotas disponibles';
  $('lista-n').textContent = disponibles.length + ' cerca de ti';

  $('tarjetas').innerHTML = disponibles.map(d => {
    const detalle = esDueno
      ? `<p>⭐ ${d.rating} · 📍 ${d.km} km · 🕒 ${d.horario}</p><p>Razas: ${d.razas}</p>`
      : `<p>${d.raza} · ${d.tamano} · 📍 ${d.km} km</p><p>Dueño: ${d.dueno}</p>`;
    return `<div class="tarjeta">
      <span class="t-icono">${d.icono}</span>
      <span><b>${d.nombre}</b>${detalle}</span>
    </div>`;
  }).join('');

  mostrar('s-app');
}

function salir() {
  document.querySelectorAll('form').forEach(f => f.reset());
  cambiarRol();
  mostrar('s-home');
}