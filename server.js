// server.js
const express = require('express');
const app = express();
app.use(express.json());

// Base de datos simulada (en memoria)
let personajes = [];
let nextId = 1;

// Modelo de personaje
class Personaje {
  constructor(nombre, colorPiel, raza, fuerza, agilidad, magia, conocimiento) {
    this.id = nextId++;
    this.nombre = nombre;
    this.colorPiel = colorPiel;
    this.raza = raza;
    this.fuerza = fuerza;
    this.agilidad = agilidad;
    this.magia = magia;
    this.conocimiento = conocimiento;
  }
}

// CRUD de personajes

// Crear personaje (POST)
app.post('/personajes', (req, res) => {
  const { nombre, colorPiel, raza, fuerza, agilidad, magia, conocimiento } = req.body;
  const nuevo = new Personaje(nombre, colorPiel, raza, fuerza, agilidad, magia, conocimiento);
  personajes.push(nuevo);
  res.status(201).json(nuevo);
});

// Listar personajes (GET)
app.get('/personajes', (req, res) => {
  res.json(personajes);
});

// Consultar por ID (GET)
app.get('/personajes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const personaje = personajes.find(p => p.id === id);
  if (!personaje) return res.status(404).json({ error: 'Personaje no encontrado' });
  res.json(personaje);
});

// Actualizar personaje (PUT)
app.put('/personajes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = personajes.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Personaje no encontrado' });

  const { nombre, colorPiel, raza, fuerza, agilidad, magia, conocimiento } = req.body;
  personajes[index] = { ...personajes[index], nombre, colorPiel, raza, fuerza, agilidad, magia, conocimiento };
  res.json(personajes[index]);
});

// Eliminar personaje (DELETE)
app.delete('/personajes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = personajes.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Personaje no encontrado' });
  personajes.splice(index, 1);
  res.status(204).send();
});

// Sistema de batalla
app.post('/batalla', (req, res) => {
  const { idPersonaje1, idPersonaje2 } = req.body;
  const p1 = personajes.find(p => p.id === idPersonaje1);
  const p2 = personajes.find(p => p.id === idPersonaje2);

  if (!p1 || !p2) {
    return res.status(404).json({ error: 'Uno o ambos personajes no existen' });
  }

  // Logica de combate: suma ponderada de atributos
  const calcularPoder = (p) => {
    return (p.fuerza * 0.4) + (p.agilidad * 0.2) + (p.magia * 0.3) + (p.conocimiento * 0.1);
  };

  const poder1 = calcularPoder(p1);
  const poder2 = calcularPoder(p2);

  let ganador = null;
  let detalles = `Batalla entre ${p1.nombre} y ${p2.nombre}\n`;
  detalles += `Poder ${p1.nombre}: ${poder1.toFixed(2)}\n`;
  detalles += `Poder ${p2.nombre}: ${poder2.toFixed(2)}\n`;

  if (poder1 > poder2) {
    ganador = p1;
    detalles += `Ganador: ${p1.nombre}`;
  } else if (poder2 > poder1) {
    ganador = p2;
    detalles += `Ganador: ${p2.nombre}`;
  } else {
    detalles += `Empate absoluto`;
  }

  res.json({
    ganador: ganador ? ganador.nombre : null,
    puntajeGanador: ganador ? calcularPoder(ganador).toFixed(2) : null,
    resumen: detalles
  });
});

// Iniciar servidor
app.listen(3000, () => {
  console.log('API RPG corriendo en http://localhost:3000');
});