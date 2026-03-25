const socket = io();

const $messageform = $('#message-form');
const $messageBox = $('#message');
const $chat = $('#chat');

const $nickForm = $('#nickform');
const $nickError = $('#nickerror');
const $nickname = $('#nickname');
const $users = $('#usernames');

// LOGIN
$nickForm.submit(e => {
    e.preventDefault();

    const nombreUsuario = $nickname.val().trim();

    if (nombreUsuario === "") {
        $nickError.html('<div class="alert alert-danger">Nombre vacío</div>');
        return;
    }

    socket.emit('nuevo usuario', nombreUsuario, data => {
        if (data) {
            $('#nickWrap').hide();
            $('#contentWrap').show();
        } else {
            $nickError.html('<div class="alert alert-danger">Usuario ya existe</div>');
        }
        $nickname.val('');
    });
});

// MENSAJES
$messageform.submit(e => {
    e.preventDefault();

    socket.emit('Enviar mensaje', $messageBox.val(), data => {
        if (data) {
            $chat.append(`<p class="error">${data}</p>`);
        }
    });

    $messageBox.val('');
});

// MENSAJE NORMAL
socket.on('nuevo mensaje', data => {
    $chat.append(`
        <p>
            <b style="color:${data.color}">
                <i class="fa ${data.icon}"></i> ${data.nick}
            </b>: ${data.msg}
        </p>
    `);
});

// MENSAJE PRIVADO
socket.on('whisper', data => {
    $chat.append(`<p class="whisper"><b>${data.nick}:</b> ${data.msg}</p>`);
});

// LISTA USUARIOS
socket.on('usernames', data => {
    let html = '';

    for (let i = 0; i < data.length; i++) {
        html += `<p><i class="fas fa-user"></i> ${data[i]}</p>`;
    }

    $users.html(html);
});
