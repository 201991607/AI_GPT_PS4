
const chat = document.getElementById("chat");
const input = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");

// إضافة رسالة إلى المحادثة
function addMessage(text, type) {
  const message = document.createElement("div");

  message.className = "message " + type;
  message.textContent = text;

  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;

  return message;
}

// إرسال الرسالة إلى AI GPT PS4
async function sendMessage() {
  const message = input.value.trim();

  if (!message) {
    return;
  }

  // عرض رسالة المستخدم
  addMessage(message, "user");

  input.value = "";
  input.disabled = true;
  sendBtn.disabled = true;

  // مؤشر الانتظار
  const loading = addMessage(
    "🤖 AI GPT يفكر...",
    "bot"
  );

  try {
    // الاتصال بالخادم
    const response = await fetch("/api/chat", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        message: message
      })
    });

    const data = await response.json();

    loading.remove();

    if (!response.ok) {
      throw new Error(
        data.error || "حدث خطأ في الاتصال"
      );
    }

    // عرض إجابة الذكاء الاصطناعي
    addMessage(
      data.reply || "لم تصل إجابة",
      "bot"
    );

  } catch (error) {
    loading.remove();

    addMessage(
      "❌ " + error.message +
      "\nتأكد من تشغيل الخادم والاتصال بالإنترنت.",
      "bot"
    );

  } finally {
    input.disabled = false;
    sendBtn.disabled = false;
    input.focus();
  }
}

// الإرسال باستخدام زر Enter
input.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    sendMessage();
  }
});

console.log("AI GPT PS4 JavaScript Ready!");
