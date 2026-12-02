require('dotenv').config(); // se lee y se carga el archivo .env
const express = require('express'); // convierte codigo en una api
const { MongoClient } = require('mongodb'); // permite conectarse a Atlas

const app = express(); // se crea una app express
app.use(express.json()); // IMPORTANTE: permite recibir datos en formato JSON (body)

const client = new MongoClient(process.env.MONGODB_URI); // comunicacion con atlas
let alumnos;

// 1. Obtener todos los alumnos
app.get('/alumnos', async (req, res) => {
    const lista = await alumnos.find().toArray();
    res.json(lista);
});

// 2. Mostrar un alumno por su matrícula
app.get('/alumnos/:matricula', async (req, res) => {
    const alumno = await alumnos.findOne({ matricula: req.params.matricula });
    
    if (!alumno) {
        return res.status(404).json({ mensaje: 'Alumno no encontrado' });
    }
    res.json(alumno);
});

// 3. Crear un alumno nuevo (AGREGADO)
app.post('/alumnos', async (req, res) => {
    try {
        const nuevo = req.body;

        if (!nuevo.matricula) {
            return res.status(400).json({ mensaje: 'La matrícula es obligatoria' });
        }

        // Evitar matrículas duplicadas
        const existe = await alumnos.findOne({ matricula: String(nuevo.matricula) });
        if (existe) {
            return res.status(409).json({ mensaje: 'Ya existe un alumno con esa matrícula' });
        }

        // Asegura que la matrícula se guarde como texto para que coincida con GET/PUT/DELETE
        nuevo.matricula = String(nuevo.matricula);

        const resultado = await alumnos.insertOne(nuevo);
        res.status(201).json({ mensaje: 'Alumno creado correctamente', id: resultado.insertedId });
    } catch (err) {
        res.status(500).json({ mensaje: 'Error al crear el alumno' });
    }
});

// 4. Actualizar un alumno por su matrícula
app.put('/alumnos/:matricula', async (req, res) => {
    const datos = { ...req.body };
    delete datos._id; // Evita error de MongoDB si envías el _id en el JSON

    const resultado = await alumnos.updateOne(
        { matricula: req.params.matricula }, // Filtro: a quién actualizar
        { $set: datos }                      // Datos nuevos enviados en el body
    );

    if (resultado.matchedCount === 0) {
        return res.status(404).json({ mensaje: 'Alumno no encontrado' });
    }
    res.json({ mensaje: 'Alumno actualizado correctamente' });
});

// 5. Eliminar un alumno por su matrícula
app.delete('/alumnos/:matricula', async (req, res) => {
    const resultado = await alumnos.deleteOne({ matricula: req.params.matricula });

    if (resultado.deletedCount === 0) {
        return res.status(404).json({ mensaje: 'Alumno no encontrado' });
    }
    res.json({ mensaje: 'Alumno eliminado correctamente' });
});

client.connect().then(() => {
    alumnos = client.db('Universidad').collection('alumnos');
    app.listen(3000, () => console.log('API lista en http://localhost:3000/alumnos'));
});
