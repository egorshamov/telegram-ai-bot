const { Telegraf } = require("telegraf");

const bot = new Telegraf(process.env.BOT_TOKEN);

const history = {};

bot.start((ctx) => {
  ctx.reply("Привет! Я твой AI помощник 📚");
});

bot.on("text", async (ctx) => {
  const id = ctx.from.id;
  const text = ctx.message.text;

  if (!history[id]) history[id] = [];

  history[id].push({ role: "user", content: text });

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
            content: "Ты умный учебный помощник. Объясняй просто и понятно.",
          },
          ...history[id].slice(-10),
        ],
      }),
    });

    const data = await res.json();
    const answer = data.choices?.[0]?.message?.content || "Ошибка";

    history[id].push({ role: "assistant", content: answer });

    ctx.reply(answer);
  } catch (e) {
    ctx.reply("Ошибка AI");
  }
});

bot.launch();