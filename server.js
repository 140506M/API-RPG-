const express = require('express');
const app = express();
app.use(express.json());

let personajes = [];
let nextId = 1;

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

app.post('/personajes', (req, res) => {
  const { nombre, colorPiel, raza, fuerza, agilidad, magia, conocimiento } = req.body;
  const nuevo = new Personaje(nombre, colorPiel, raza, fuerza, agilidad, magia, conocimiento);
  personajes.push(nuevo);
  res.status(201).json(nuevo);
});

app.get('/personajes', (req, res) => {
  res.json(personajes);
});

app.get('/personajes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const personaje = personajes.find(p => p.id === id);
  if (!personaje) return res.status(404).json({ error: 'Personaje no encontrado' });
  res.json(personaje);
});

app.put('/personajes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = personajes.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Personaje no encontrado' });
  const { nombre, colorPiel, raza, fuerza, agilidad, magia, conocimiento } = req.body;
  personajes[index] = { ...personajes[index], nombre, colorPiel, raza, fuerza, agilidad, magia, conocimiento };
  res.json(personajes[index]);
});

app.delete('/personajes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = personajes.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Personaje no encontrado' });
  personajes.splice(index, 1);
  res.status(204).send();
});

app.post('/batalla', (req, res) => {
  const { idPersonaje1, idPersonaje2 } = req.body;
  const p1 = personajes.find(p => p.id === idPersonaje1);
  const p2 = personajes.find(p => p.id === idPersonaje2);
  if (!p1 || !p2) {
    return res.status(404).json({ error: 'Uno o ambos personajes no existen' });
  }
  const calcularPoder = (p) => {
    return (p.fuerza * 0.4) + (p.agilidad * 0.2) + (p.magia * 0.3) + (p.conocimiento * 0.1);
  };
  const poder1 = calcularPoder(p1);
  const poder2 = calcularPoder(p2);
  let ganador = null;
  let detalles = 'Batalla entre ' + p1.nombre + ' y ' + p2.nombre + '\n';
  detalles += 'Poder ' + p1.nombre + ': ' + poder1.toFixed(2) + '\n';
  detalles += 'Poder ' + p2.nombre + ': ' + poder2.toFixed(2) + '\n';
  if (poder1 > poder2) {
    ganador = p1;
    detalles += 'Ganador: ' + p1.nombre;
  } else if (poder2 > poder1) {
    ganador = p2;
    detalles += 'Ganador: ' + p2.nombre;
  } else {
    detalles += 'Empate absoluto';
  }
  res.json({
    ganador: ganador ? ganador.nombre : null,
    puntajeGanador: ganador ? calcularPoder(ganador).toFixed(2) : null,
    resumen: detalles
  });
});

app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RPG API</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #FFF5F5;
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        h1 {
            text-align: center;
            color: #E8A0BF;
            font-size: 2.5rem;
            margin-bottom: 10px;
        }
        .subtitle {
            text-align: center;
            color: #F3C5C5;
            margin-bottom: 30px;
            font-size: 1.1rem;
        }
        .card {
            background: white;
            border-radius: 20px;
            padding: 25px;
            margin-bottom: 25px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
            border: 1px solid #FDE2E2;
        }
        .card h2 {
            color: #E8A0BF;
            margin-bottom: 20px;
            border-left: 4px solid #fff8ba;
            padding-left: 15px;
        }
        .form-group {
            margin-bottom: 15px;
        }
        label {
            display: block;
            margin-bottom: 5px;
            color: #C9A9A9;
            font-weight: 500;
        }
        input, select {
            width: 100%;
            padding: 12px;
            border-radius: 12px;
            border: 1px solid #FDE2E2;
            background: #FFFBFB;
            font-size: 14px;
        }
        input:focus, select:focus {
            outline: none;
            border-color: #E8A0BF;
            box-shadow: 0 0 0 3px rgba(232,160,191,0.1);
        }
        .stats-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
        .slider-container {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        input[type="range"] {
            flex: 1;
            -webkit-appearance: none;
            background: #FDE2E2;
            height: 6px;
            border-radius: 5px;
        }
        input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: #E8A0BF;
            cursor: pointer;
        }
        .stat-value {
            min-width: 35px;
            text-align: center;
            color: #E8A0BF;
            font-weight: bold;
        }
        button {
            background: #fff8ba;
            color: #C9A9A9;
            border: none;
            padding: 12px 25px;
            border-radius: 12px;
            cursor: pointer;
            font-size: 16px;
            font-weight: bold;
            width: 100%;
        }
        button:hover {
            background: #E8A0BF;
            color: white;
            transform: translateY(-2px);
        }
        .delete-btn {
            background: #FFB5B5;
            color: white;
        }
        .delete-btn:hover {
            background: #FF9494;
        }
        .battle-btn {
            background: #fff8ba;
            color: #C9A9A9;
        }
        .battle-btn:hover {
            background: #E8A0BF;
            color: white;
        }
        .personajes-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
            gap: 15px;
        }
        .personaje-card {
            background: #FFFBFB;
            border-radius: 15px;
            padding: 15px;
            border: 1px solid #FDE2E2;
            cursor: pointer;
            transition: all 0.3s;
        }
        .personaje-card:hover {
            transform: translateY(-3px);
            border-color: #E8A0BF;
        }
        .personaje-card.selected {
            background: #FFF0F0;
            border-color: #E8A0BF;
        }
        .personaje-nombre {
            font-size: 1.2rem;
            font-weight: bold;
            color: #E8A0BF;
            margin-bottom: 10px;
        }
        .personaje-raza {
            font-size: 0.8rem;
            color: #F3C5C5;
            margin-bottom: 10px;
        }
        .personaje-stats {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 10px;
        }
        .stat-badge {
            background: #FDE2E2;
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 12px;
            color: #C9A9A9;
        }
        .battle-selectors {
            display: grid;
            grid-template-columns: 1fr auto 1fr;
            gap: 15px;
            align-items: center;
            margin-bottom: 20px;
        }
        .vs-text {
            font-size: 24px;
            font-weight: bold;
            color: #E8A0BF;
        }
        .resultado {
            background: #FFF0F0;
            padding: 15px;
            border-radius: 15px;
            margin-top: 20px;
            font-family: monospace;
            white-space: pre-wrap;
            font-size: 14px;
            color: #C9A9A9;
            border: 1px solid #FDE2E2;
        }
        .toast {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #fff8ba;
            color: #C9A9A9;
            padding: 12px 20px;
            border-radius: 12px;
            font-weight: bold;
            display: none;
        }
        @media (max-width: 768px) {
            .stats-row, .battle-selectors {
                grid-template-columns: 1fr;
            }
            .vs-text {
                text-align: center;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>RPG API</h1>
        <div class="subtitle">Gestiona tus personajes y simula batallas</div>

        <div class="card">
            <h2>Crear Personaje</h2>
            <form id="crearForm">
                <div class="stats-row">
                    <div class="form-group">
                        <label>Nombre</label>
                        <input type="text" id="nombre" placeholder="Ej: Gandalf" required>
                    </div>
                    <div class="form-group">
                        <label>Color de Piel</label>
                        <input type="text" id="colorPiel" placeholder="Ej: Blanca" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Raza</label>
                    <select id="raza">
                        <option value="Humano">Humano</option>
                        <option value="Elfo">Elfo</option>
                        <option value="Enano">Enano</option>
                        <option value="Istari">Istari (Mago)</option>
                        <option value="Orco">Orco</option>
                        <option value="Bestia">Bestia</option>
                    </select>
                </div>
                <div class="stats-row">
                    <div class="form-group">
                        <label>Fuerza</label>
                        <div class="slider-container">
                            <input type="range" id="fuerza" min="0" max="100" value="50" oninput="updateStat('fuerzaVal', this.value)">
                            <span id="fuerzaVal" class="stat-value">50</span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Agilidad</label>
                        <div class="slider-container">
                            <input type="range" id="agilidad" min="0" max="100" value="50" oninput="updateStat('agilidadVal', this.value)">
                            <span id="agilidadVal" class="stat-value">50</span>
                        </div>
                    </div>
                </div>
                <div class="stats-row">
                    <div class="form-group">
                        <label>Magia</label>
                        <div class="slider-container">
                            <input type="range" id="magia" min="0" max="100" value="50" oninput="updateStat('magiaVal', this.value)">
                            <span id="magiaVal" class="stat-value">50</span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Conocimiento</label>
                        <div class="slider-container">
                            <input type="range" id="conocimiento" min="0" max="100" value="50" oninput="updateStat('conocimientoVal', this.value)">
                            <span id="conocimientoVal" class="stat-value">50</span>
                        </div>
                    </div>
                </div>
                <button type="submit">Crear Personaje</button>
            </form>
        </div>

        <div class="card">
            <h2>Simular Batalla</h2>
            <div class="battle-selectors">
                <select id="batallaPersonaje1">
                    <option value="">Selecciona Personaje 1</option>
                </select>
                <span class="vs-text">VS</span>
                <select id="batallaPersonaje2">
                    <option value="">Selecciona Personaje 2</option>
                </select>
            </div>
            <button class="battle-btn" onclick="simularBatalla()">COMBATE</button>
            <div id="resultadoBatalla" class="resultado">Esperando batalla...</div>
        </div>

        <div class="card">
            <h2>Mis Personajes</h2>
            <div style="display: flex; gap: 10px; margin-bottom: 15px;">
                <button onclick="cargarPersonajes()" style="width: auto; padding: 8px 20px;">Actualizar</button>
                <button onclick="limpiarSeleccion()" style="width: auto; padding: 8px 20px; background: #FDE2E2;">Limpiar</button>
            </div>
            <div id="personajesList" class="personajes-grid">
                Cargando personajes...
            </div>
        </div>

        <div class="card" id="editarCard" style="display: none;">
            <h2>Editar Personaje</h2>
            <div id="seleccionadoInfo"></div>
            <form id="editarForm">
                <div class="stats-row">
                    <div class="form-group">
                        <label>Nombre</label>
                        <input type="text" id="editNombre">
                    </div>
                    <div class="form-group">
                        <label>Color de Piel</label>
                        <input type="text" id="editColorPiel">
                    </div>
                </div>
                <div class="form-group">
                    <label>Raza</label>
                    <select id="editRaza">
                        <option value="Humano">Humano</option>
                        <option value="Elfo">Elfo</option>
                        <option value="Enano">Enano</option>
                        <option value="Istari">Istari (Mago)</option>
                        <option value="Orco">Orco</option>
                        <option value="Bestia">Bestia</option>
                    </select>
                </div>
                <div class="stats-row">
                    <div class="form-group">
                        <label>Fuerza</label>
                        <input type="number" id="editFuerza" min="0" max="100">
                    </div>
                    <div class="form-group">
                        <label>Agilidad</label>
                        <input type="number" id="editAgilidad" min="0" max="100">
                    </div>
                </div>
                <div class="stats-row">
                    <div class="form-group">
                        <label>Magia</label>
                        <input type="number" id="editMagia" min="0" max="100">
                    </div>
                    <div class="form-group">
                        <label>Conocimiento</label>
                        <input type="number" id="editConocimiento" min="0" max="100">
                    </div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <button type="submit">Guardar Cambios</button>
                    <button type="button" class="delete-btn" onclick="eliminarPersonaje()">Eliminar</button>
                </div>
            </form>
        </div>
    </div>

    <div id="toast" class="toast"></div>

    <script>
        let personajes = [];
        let personajeSeleccionado = null;

        function updateStat(id, value) {
            document.getElementById(id).textContent = value;
        }

        function mostrarMensaje(texto, esError) {
            var toast = document.getElementById('toast');
            toast.textContent = texto;
            toast.style.backgroundColor = esError ? '#FFB5B5' : '#fff8ba';
            toast.style.display = 'block';
            setTimeout(function() {
                toast.style.display = 'none';
            }, 3000);
        }

        async function cargarPersonajes() {
            try {
                var response = await fetch('/personajes');
                personajes = await response.json();
                var container = document.getElementById('personajesList');
                if (personajes.length === 0) {
                    container.innerHTML = '<div style="text-align: center; padding: 40px; color: #F3C5C5;">No hay personajes. Crea uno</div>';
                } else {
                    var html = '';
                    for (var i = 0; i < personajes.length; i++) {
                        var p = personajes[i];
                        var selectedClass = '';
                        if (personajeSeleccionado && personajeSeleccionado.id === p.id) {
                            selectedClass = 'selected';
                        }
                        html += '<div class="personaje-card ' + selectedClass + '" onclick="seleccionarPersonaje(' + p.id + ')">';
                        html += '<div class="personaje-nombre">' + p.nombre + '</div>';
                        html += '<div class="personaje-raza">' + p.raza + '</div>';
                        html += '<div class="personaje-stats">';
                        html += '<span class="stat-badge">F: ' + p.fuerza + '</span>';
                        html += '<span class="stat-badge">A: ' + p.agilidad + '</span>';
                        html += '<span class="stat-badge">M: ' + p.magia + '</span>';
                        html += '<span class="stat-badge">C: ' + p.conocimiento + '</span>';
                        html += '</div></div>';
                    }
                    container.innerHTML = html;
                }
                var options = '';
                for (var j = 0; j < personajes.length; j++) {
                    options += '<option value="' + personajes[j].id + '">' + personajes[j].nombre + '</option>';
                }
                document.getElementById('batallaPersonaje1').innerHTML = '<option value="">Selecciona Personaje 1</option>' + options;
                document.getElementById('batallaPersonaje2').innerHTML = '<option value="">Selecciona Personaje 2</option>' + options;
            } catch (error) {
                mostrarMensaje('Error al cargar personajes', true);
            }
        }

        function seleccionarPersonaje(id) {
            personajeSeleccionado = personajes.find(function(p) { return p.id === id; });
            if (!personajeSeleccionado) return;
            document.getElementById('editarCard').style.display = 'block';
            document.getElementById('seleccionadoInfo').innerHTML = '<p>Editando: <strong>' + personajeSeleccionado.nombre + '</strong></p>';
            document.getElementById('editNombre').value = personajeSeleccionado.nombre;
            document.getElementById('editColorPiel').value = personajeSeleccionado.colorPiel;
            document.getElementById('editRaza').value = personajeSeleccionado.raza;
            document.getElementById('editFuerza').value = personajeSeleccionado.fuerza;
            document.getElementById('editAgilidad').value = personajeSeleccionado.agilidad;
            document.getElementById('editMagia').value = personajeSeleccionado.magia;
            document.getElementById('editConocimiento').value = personajeSeleccionado.conocimiento;
            cargarPersonajes();
        }

        function limpiarSeleccion() {
            personajeSeleccionado = null;
            document.getElementById('editarCard').style.display = 'none';
            cargarPersonajes();
        }

        document.getElementById('crearForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            var personaje = {
                nombre: document.getElementById('nombre').value,
                colorPiel: document.getElementById('colorPiel').value,
                raza: document.getElementById('raza').value,
                fuerza: parseInt(document.getElementById('fuerza').value),
                agilidad: parseInt(document.getElementById('agilidad').value),
                magia: parseInt(document.getElementById('magia').value),
                conocimiento: parseInt(document.getElementById('conocimiento').value)
            };
            try {
                var response = await fetch('/personajes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(personaje)
                });
                if (response.ok) {
                    mostrarMensaje('Personaje creado exitosamente', false);
                    cargarPersonajes();
                    e.target.reset();
                    document.getElementById('fuerza').value = 50;
                    document.getElementById('agilidad').value = 50;
                    document.getElementById('magia').value = 50;
                    document.getElementById('conocimiento').value = 50;
                    document.getElementById('fuerzaVal').textContent = 50;
                    document.getElementById('agilidadVal').textContent = 50;
                    document.getElementById('magiaVal').textContent = 50;
                    document.getElementById('conocimientoVal').textContent = 50;
                }
            } catch (error) {
                mostrarMensaje('Error al crear personaje', true);
            }
        });

        document.getElementById('editarForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            if (!personajeSeleccionado) return;
            var personaje = {
                nombre: document.getElementById('editNombre').value,
                colorPiel: document.getElementById('editColorPiel').value,
                raza: document.getElementById('editRaza').value,
                fuerza: parseInt(document.getElementById('editFuerza').value),
                agilidad: parseInt(document.getElementById('editAgilidad').value),
                magia: parseInt(document.getElementById('editMagia').value),
                conocimiento: parseInt(document.getElementById('editConocimiento').value)
            };
            try {
                var response = await fetch('/personajes/' + personajeSeleccionado.id, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(personaje)
                });
                if (response.ok) {
                    mostrarMensaje('Personaje actualizado', false);
                    cargarPersonajes();
                    limpiarSeleccion();
                }
            } catch (error) {
                mostrarMensaje('Error al actualizar', true);
            }
        });

        async function eliminarPersonaje() {
            if (!personajeSeleccionado) return;
            if (!confirm('Eliminar a ' + personajeSeleccionado.nombre + '?')) return;
            try {
                var response = await fetch('/personajes/' + personajeSeleccionado.id, {
                    method: 'DELETE'
                });
                if (response.ok) {
                    mostrarMensaje(personajeSeleccionado.nombre + ' ha sido eliminado', false);
                    cargarPersonajes();
                    limpiarSeleccion();
                }
            } catch (error) {
                mostrarMensaje('Error al eliminar', true);
            }
        }

        async function simularBatalla() {
            var id1 = document.getElementById('batallaPersonaje1').value;
            var id2 = document.getElementById('batallaPersonaje2').value;
            if (!id1 || !id2) {
                mostrarMensaje('Selecciona dos personajes para la batalla', true);
                return;
            }
            if (id1 === id2) {
                mostrarMensaje('Un personaje no puede pelear contra si mismo', true);
                return;
            }
            try {
                var response = await fetch('/batalla', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ idPersonaje1: parseInt(id1), idPersonaje2: parseInt(id2) })
                });
                var resultado = await response.json();
                document.getElementById('resultadoBatalla').innerHTML = resultado.resumen.replace(/\\n/g, '<br>');
                mostrarMensaje(resultado.ganador ? resultado.ganador + ' es el ganador' : 'Empate', false);
            } catch (error) {
                mostrarMensaje('Error en la batalla', true);
            }
        }

        cargarPersonajes();
    </script>
</body>
</html>
  `);
});

app.listen(3009, () => {
  console.log('API RPG corriendo en http://localhost:3009');
});