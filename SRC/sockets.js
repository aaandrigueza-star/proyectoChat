const colors = ['red','blue','green','orange','purple','pink','brown'];

const icons = [
    'fa-user',
    'fa-user-astronaut',
    'fa-user-secret',
    'fa-user-ninja',
    'fa-user-tie',
    'fa-user-graduate'
];

const chat = require('./Models/Chat');

module.exports = function (io) {

    let users = {};

    io.on('connection', async socket => {
        console.log('Nuevo usuario conectado');

        let messages = [];
        try {
            messages = await chat.find({}).limit(8);
        } catch (error) {
            console.log('Error cargando mensajes:', error.message);
        }

        socket.emit('cargando viejos mensajes', messages);

        socket.on('nuevo usuario', (data, cb) => {

            if (data in users) {
                return cb(false);
            }

            socket.nickname = data;

            socket.user = {
                nick: data,
                color: colors[Math.floor(Math.random() * colors.length)],
                icon: icons[Math.floor(Math.random() * icons.length)]
            };

            users[data] = socket;

            updateNicknames();
            cb(true);
        });

        socket.on("Enviar mensaje", async (data, cb) => {

            if (!data) {
                if (cb) cb("Mensaje vacío");
                return;
            }

            let msg = data.trim();

            if (msg.length === 0) {
                if (cb) cb("No puedes enviar un mensaje vacío");
                return;
            }

            //  MENSAJES PRIVADOS
            if (msg.substr(0,3) === '/w ') {

                msg = msg.substr(3);
                const index = msg.indexOf(' ');

                if (index != -1) {
                    let name = msg.substring(0, index);
                    let mensaje = msg.substring(index + 1);

                    if (name in users) {

                        //  Enviar al destinatario
                        users[name].emit('whisper', {
                            msg: mensaje,
                            nick: socket.nickname,
                            privado: true
                        });

                        //  Enviar también al emisor (TÚ)
                        socket.emit('whisper', {
                            msg: mensaje,
                            nick: socket.nickname,
                            privado: true,
                            para: name
                        });

                    } else {
                        if (cb) cb('Usuario no existe');
                    }

                } else {
                    if (cb) cb('Mensaje inválido');
                }

            } else {

                // MENSAJES PÚBLICOS
                try {
                    const newMsg = new chat({
                        msg: msg,
                        nick: socket.nickname
                    });

                    await newMsg.save();
                } catch (error) {
                    console.log('Error guardando mensaje:', error.message);
                }

                io.sockets.emit('nuevo mensaje', {
                    nick: socket.user.nick,
                    msg: msg,
                    color: socket.user.color,
                    icon: socket.user.icon
                });

                if (cb) cb();
            }
        });

        socket.on('disconnect', () => {
            if (!socket.nickname) return;

            delete users[socket.nickname];
            updateNicknames();
        });

        function updateNicknames() {
            io.sockets.emit('usernames', Object.keys(users));
        }

    });
};
