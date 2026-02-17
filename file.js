// === MIA TIKTOK LIVE BOT ===
// Mia - 2k3, quê Phú Thọ 💖
// Idol kết nối: @miacongchuahihi

import { WebcastPushConnection } from "tiktok-live-connector";
import OpenAI from "openai";

// ⚙️ Cấu hình cơ bản
const TIKTOK_USERNAME = "miacongchuahihi"; // Cố định idol bạn yêu cầu
const openaiKey = process.env.OPENAI_API_KEY || null;
const aiEnabled = !!openaiKey;
const openai = aiEnabled ? new OpenAI({ apiKey: openaiKey }) : null;

// === Phản hồi nhanh (nếu không bật AI) ===
const RESPONSES = {
  hello: ["Hi @NAME 💖 Mia chào bạn nè!", "@NAME ơi hello nha~ 🩷"],
  chao: ["Chào @NAME nha 💕", "Welcome @NAME 😍"],
  ngu: ["Ngủ ngon nha @NAME 😴", "Mơ đẹp cùng Mia nha~ 🌙"],
  xinh: ["Ui @NAME khen làm Mia ngại quá 😳", "Cảm ơn @NAME nhiều nha 💕"],
  fl: ["@NAME follow Mia nha 🥰", "@NAME ơi ủng hộ 1 fl nhẹ nè 💖"],
  camon: ["Cảm ơn @NAME nhiều nha 💖", "Biết ơn @NAME iu 🥰"]
};

function cleanName(name) {
  return name.replace(/^\d+/, "").trim();
}

async function aiReply(user, text) {
  if (!aiEnabled) return null;
  const prompt = `Bạn là Mia, cô gái dễ thương sinh năm 2k3, quê Phú Thọ. 
Người dùng ${user} vừa nói: "${text}". 
Hãy trả lời tự nhiên, thân thiện, hài hước nhẹ, bằng tiếng Việt. (chừng 1–2 câu)`;
  try {
    const res = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }]
    });
    return res.choices[0].message.content.trim();
  } catch (err) {
    console.error("❌ Lỗi AI:", err.message);
    return null;
  }
}

function quickReply(username, comment) {
  const lower = comment.toLowerCase();
  for (const [key, arr] of Object.entries(RESPONSES)) {
    if (lower.includes(key)) {
      return arr[Math.floor(Math.random() * arr.length)].replace("@NAME", cleanName(username));
    }
  }
  return null;
}

const connection = new WebcastPushConnection(TIKTOK_USERNAME);

connection.connect()
  .then(state => console.log(`✅ Mia đã vào phòng live của @${TIKTOK_USERNAME} (Viewers: ${state.roomInfo.viewerCount})`))
  .catch(err => console.error("❌ Lỗi kết nối:", err));

connection.on("chat", async (data) => {
  const user = data.uniqueId;
  const msg = data.comment;
  console.log(`💬 ${user}: ${msg}`);

  let reply = quickReply(user, msg);
  if (!reply && aiEnabled) reply = await aiReply(user, msg);

  if (reply) console.log(`🤖 → ${reply}`);
});

connection.on("member", data => {
  console.log(`👋 @${data.uniqueId} vừa vào phòng!`);
});

setInterval(() => {
  console.log("📢 @mn cho Mia xin 1 fl và 1 tim đội nhé cảm ơn mn 💖");
}, 60000);
