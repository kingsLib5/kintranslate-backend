// proxy.js - Run this with: node proxy.js
// Install deps first: npm install express cors

import express from "express";
import cors from "cors";

const app = express();
app.use(cors({ origin: "https://kin-translator.vercel.app" }));
app.use(express.json());

app.post("/api/translate", async (req, res) => {
  const { text, sourceLang, targetLang } = req.body;

  if (!text || !sourceLang || !targetLang) {
    return res.status(400).json({ error: "Missing text, sourceLang, or targetLang" });
  }

  // MyMemory uses language codes like "en", "es", "fr"
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;

  console.log("→ MyMemory request:", url);

  try {
    const response = await fetch(url);
    const data = await response.json();

    console.log("✓ MyMemory response:", JSON.stringify(data, null, 2));

    if (data.responseStatus !== 200) {
      return res.status(400).json({ error: data.responseDetails || "Translation failed" });
    }

    res.json({ translated: data.responseData.translatedText });
  } catch (err) {
    console.error("✗ Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => {
  console.log("✓ Proxy running on http://localhost:3001 (MyMemory — no API key needed)");
});