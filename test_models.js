const fs = require("fs");
const path = require("path");

async function run() {
  try {
    const envFile = fs.readFileSync(path.join(__dirname, ".env.local"), "utf8");
    const apiKeyMatch = envFile.match(/GEMINI_API_KEY=(.*)/);
    if (!apiKeyMatch) throw new Error("No API key found in .env.local");
    const key = apiKeyMatch[1].trim();

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    const data = await res.json();
    if (data.models) {
      const genModels = data.models.filter(m => m.supportedGenerationMethods?.includes("generateContent") && m.name.includes("gemini"));
      console.log("Supported text models:");
      genModels.forEach(m => console.log(m.name));
    } else {
      console.log(data);
    }
  } catch(e) {
    console.error(e);
  }
}
run();
