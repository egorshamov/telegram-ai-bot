const { Telegraf } = require("telegraf");

const bot = new Telegraf(process.env.BOT_TOKEN);

// память пользователей
const memory = {};

function addMemory(id, role, content) {
  if (!memory[id]) memory[id] = [];
  memory[id].push({ role, content });

  // оставляем только последние 12 сообщений
  if (memory[id].length > 12) {
    memory[id].shift();
  }
}

bot.start((ctx) => {
  ctx.reply("🤖 Привет! Я твой AI помощник.\nСпроси меня что угодно по учебе.");
});

bot.on("text", async (ctx) => {
  const id = ctx.from.id;
  const text = ctx.message.text;

  addMemory(id, "user", text);

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content:
              "Ты дружелюбный AI-учитель. Объясняй просто, с примерами и шагами.",
          },
          ...(memory[id] || []),
        ],
      }),
    });

    const data = await res.json();
    const answer =
      data.choices?.[0]?.message?.content ||
      "❌ Ошибка ответа AI";

    addMemory(id, "assistant", answer);

    // КРАСИВЫЙ вывод
    ctx.reply(
      "📚 *Ответ:*\n\n" + answer,
      { parse_mode: "Markdown" }
    );
  } catch (e) {
    ctx.reply("⚠️ Ошибка подключения к AI");
  }
});

bot.launch();

console.log("🤖 Bot is running...");