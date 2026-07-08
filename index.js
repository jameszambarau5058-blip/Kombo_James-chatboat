// Select HTML elements
const chatContainer = document.getElementById("chatContainer");
const messageInput = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearChat");
const typing = document.getElementById("typing");

// Add a message to the chat
function addMessage(sender, message) {

    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message", sender);

    const avatar = document.createElement("img");
    avatar.classList.add("avatar");

    if (sender === "ai") {
        avatar.src = "https://cdn-icons-png.flaticon.com/512/4712/4712027.png";
    } else {
        avatar.src = "https://cdn-icons-png.flaticon.com/512/9131/9131529.png";
    }

    const text = document.createElement("div");
    text.classList.add("text");
    text.innerHTML = message.replace(/\n/g, "<br>");

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(text);

    chatContainer.appendChild(messageDiv);

    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Send message to server
async function sendMessage() {

    const message = messageInput.value.trim();

    if (message === "") return;

    // Display user's message
    addMessage("user", message);

    messageInput.value = "";

    typing.style.display = "block";

    try {

        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })

        });

        const data = await response.json();

        typing.style.display = "none";

        addMessage("ai", data.reply);

    } catch (error) {

        typing.style.display = "none";

        addMessage(
            "ai",
            "Sorry, I couldn't connect to the server."
        );

        console.error(error);
    }
}

// Button click
sendBtn.addEventListener("click", sendMessage);

// Press Enter to send
messageInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

});

// Clear chat
clearBtn.addEventListener("click", function () {

    chatContainer.innerHTML = `
        <div class="message ai">
            <img src="https://cdn-icons-png.flaticon.com/512/4712/4712027.png" class="avatar">

            <div class="text">
                Hello 👋<br><br>
                I am your AI Assistant.<br><br>
                Ask me anything.
            </div>
        </div>
    `;

});