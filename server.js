
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;

// إعدادات التطبيق
app.use(express.json({ limit: "20kb" }));

// ملفات الواجهة
app.use(express.static(__dirname));

// الصفحة الرئيسية
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// فحص حالة الخادم
app.get("/health", (req, res) => {
  res.json({
    status: "online",
    name: "AI GPT PS4",
    message: "الخادم يعمل بنجاح"
  });
});

// محادثة الذكاء الاصطناعي
app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    // التحقق من الرسالة
    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        error: "اكتب رسالة صحيحة"
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        error: "الرسالة طويلة جداً"
      });
    }

    // قراءة مفتاح API من الخادم
    const key = process.env.OPENAI_API_KEY;

    if (!key) {
      return res.status(500).json({
        error: "مفتاح OpenAI غير مضبوط"
      });
    }

    // الاتصال بـ OpenAI
    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${key}`
        },

        body: JSON.stringify({
          model: "gpt-4.1-mini",

          instructions:
            "أنت AI GPT PS4، مساعد ذكي متخصص في التكنولوجيا والبرمجة وألعاب PlayStation. أجب باللغة العربية بوضوح.",

          input: message
        })
      }
    );

    const data = await response.json();

    // معالجة أخطاء OpenAI
    if (!response.ok) {
      console.error(
        "OpenAI API Error:",
        response.status
      );

      return res.status(502).json({
        error: "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي"
      });
    }

    // استخراج الإجابة
    const reply = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    // إرسال الإجابة
    return res.json({
      reply: reply || "لم تصل إجابة من الذكاء الاصطناعي"
    });

  } catch (error) {
    console.error("Server Error:", error.message);

    return res.status(500).json({
      error: "حدث خطأ داخلي في الخادم"
    });
  }
});

// تشغيل الخادم
app.listen(PORT, "0.0.0.0", () => {
  console.log("==========================");
  console.log(" AI GPT PS4");
  console.log(" Server Started");
  console.log(" Port:", PORT);
  console.log("==========================");
});
