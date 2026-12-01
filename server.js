require('dotenv').config(); //se lee y se carga el archivo .env
const express = require('express'); //convierte codigo en una api
const { MongoClient } = require('mongodb'); //permite conectarse a Atlas

const app = express();//se crea una app express
const client = new MongoClient(process.env.MONGODB_URI); //comunicacion con atlas
let alumnos;

app.get('/alumnos', async (req, res) => {
    const lista = await alumnos.find().toArray();
    res.json(lista);
});

client.connect().then(() => {
    alumnos = client.db('Universidad').collection('alumnos');
    app.listen(3000, () => console.log('API lista en http://localhost:3000/alumnos'));
});