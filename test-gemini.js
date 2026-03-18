const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");

async function test() {
  const vaultData = JSON.parse(fs.readFileSync(".vault.json", "utf-8"));
  const genAI = new GoogleGenerativeAI(vaultData.geminiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-3.0-flash" });

  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: `Say hello` }] }]
    });

    console.log(result.response.text());
  } catch (e) {
    console.error("SDK ERROR:");
    console.error(e.message);
    if (e.status) console.error("Status:", e.status);
    if (e.statusText) console.error("Text:", e.statusText);
  }
}
test();
