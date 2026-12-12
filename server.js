
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json({ limit: "20kb" }));
app.use(express.static(__dirname));

app.get("/health", (req, res) => {
  res.json({ status: "AI GPT PS4 جاهز" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "اكتب رسالة صحيحة"
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        error: "الرسالة طويلة جداً"
      });
    }

    const key = process.env.OPENAI_API_KEY;

    if (!key) {
      return res.status(500).json({
        error: "مفتاح API غير مضبوط على الخادم"
      });
    }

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
            "أنت AI GPT PS4، مساعد ذكي. أجب باللغة العربية بوضوح.",
          input: message
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenAI error:", data);
      return res.status(502).json({
        error: "تعذر الحصول على إجابة من خدمة الذكاء الاصطناعي"
      });
    }

    const reply = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    res.json({
      reply: reply || "لم تصل إجابة."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "حدث خطأ في الخادم"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("AI GPT PS4 Server Started");
});
