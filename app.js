var stompClient = null;
var username = null;

function enterChatRoom() {
    username = document.getElementById("username").value;
    if (username) {
        connect();
    } else {
        alert("Por favor, insira um username.");
        return;
    }
}

function leaveChatRoom() {
    if(stompClient) {
        var chatMessage = {
          sender: username,
          type: "LEAVE"
        };
        stompClient.send("/app/leaveUser", {}, JSON.stringify(chatMessage));
        stompClient.disconnect(() => {
            console.log("Disconnected");
            //logica para sair ou limpar
        });
    }
}

function sendMessage() {
    var messageContent = document
        .getElementById("messageInput").value.trim();
    if (messageContent && stompClient) {
        var chatMessage = {
            sender: username,
            content: messageContent,
            type: "CHAT"
        }
        stompClient.send("/app/sendMessage", {}, JSON.stringify(chatMessage));
        document.getElementById("messageInput").value = "";
    }
}

function showMessage(message) {
    var messageElement = document.createElement("div");
    if (message.type === "JOIN") {
        messageElement.innerText = message.sender + " entrou no chat!";
    } else if (message.type === "LEAVE") {
        messageElement.innerText = message.sender + " saiu do chat!";
    } else {
        messageElement.innerText = message.sender + " disse: " + message.content;
    }
    document.getElementById("messages").appendChild(messageElement);
}


function connect() {
    var socket = new SockJS(
        'https://67e1c8dd9c1a.ngrok-free.app/chat-websocket', {
        headers: {
            'ngrok-skip-browser-warning': 'true'
        }
    });

    stompClient = Stomp.over(socket);

    stompClient.connect({}, function (frame) {
        console.log("Conectado!" + frame);

        stompClient.subscribe("/topic/public",
            function(messageOutput) {
            showMessage(JSON.parse(messageOutput.body));
            });

        stompClient.send("/app/addUser", {},
            JSON.stringify({ sender: username, type: 'JOIN' }));
    });
}