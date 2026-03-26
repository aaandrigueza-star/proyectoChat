const http = require('http');
const path = require('path');
const express = require('express');
const socketio = require('socket.io');
const mongoose = require('mongoose');

const app = express();
app.set('port', process.env.PORT || 3000);

const server = http.createServer(app);
const io = socketio(server);

// Conexión a MongoDB (Render usa variable de entorno)
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Base de datos conectada'))
    .catch(err => console.log('Error DB:', err));

// sockets
require('./sockets')(io);

// archivos públicos
app.use(express.static(path.join(__dirname, "public")));

server.listen(app.get('port'), () => {
    console.log("Servidor en puerto", app.get('port'));
});