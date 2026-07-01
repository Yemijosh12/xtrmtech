var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
var aiClient = null;
function getAi() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is missing in system secrets.");
    }
    aiClient = new import_genai.GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}
app.post("/api/portfolio/analyze-site", async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Please provide a valid website URL address." });
  }
  try {
    const ai = getAi();
    let cleanUrl = url.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = "https://" + cleanUrl;
    }
    let domainName = "the website";
    try {
      const parsed = new URL(cleanUrl);
      domainName = parsed.hostname.replace("www.", "");
    } catch (e) {
    }
    const systemInstruction = `You are the chief system architect of xtrm Technologies. 
Your job is to analyze the user-pasted website URL: "${cleanUrl}" (domain reference: "${domainName}") and compile a high-performance system architecture portfolio card for it.
Re-imagine the website as an enterprise platform engineered by xtrm Technologies.
Determine:
1. The company/product name (clean, professional uppercase/mixed-case display).
2. The domain target's real-life or inspired category (e.g. 'SaaS', 'E-Commerce', 'Fintech', 'AI Core', 'Entertainment').
3. A high-impact, elite developer tagline describing their technical edge.
4. A concise, 2-sentence description outlining their core technical solution.
5. An elite brand visual theme palette comprising:
   - primaryColor: high contrast glowing cyan/blue/neon (e.g. #00f0ff, #3b82f6)
   - accentColor: active purple/violet highlight (e.g. #a855f7)
   - bgColor: a super dark background color suited to show off their interface (e.g. #090d16, #020617)
6. A list of 4 premium modern technologies used.
7. Technical Lighthouse-style metrics. Make them realistically high (e.g., Performance 94-99, Load times under 0.5s).
8. A list of 3 breakthrough design innovations or engineering features.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Provide an elite portfolio card structure for ${cleanUrl}`,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          properties: {
            title: { type: import_genai.Type.STRING },
            category: { type: import_genai.Type.STRING },
            tagline: { type: import_genai.Type.STRING },
            description: { type: import_genai.Type.STRING },
            primaryColor: { type: import_genai.Type.STRING },
            accentColor: { type: import_genai.Type.STRING },
            bgColor: { type: import_genai.Type.STRING },
            techStack: {
              type: import_genai.Type.ARRAY,
              items: { type: import_genai.Type.STRING }
            },
            metrics: {
              type: import_genai.Type.OBJECT,
              properties: {
                perfScore: { type: import_genai.Type.INTEGER },
                loadTime: { type: import_genai.Type.STRING },
                seoRank: { type: import_genai.Type.STRING },
                accessibility: { type: import_genai.Type.INTEGER }
              },
              required: ["perfScore", "loadTime", "seoRank", "accessibility"]
            },
            features: {
              type: import_genai.Type.ARRAY,
              items: { type: import_genai.Type.STRING }
            }
          },
          required: [
            "title",
            "category",
            "tagline",
            "description",
            "primaryColor",
            "accentColor",
            "bgColor",
            "techStack",
            "metrics",
            "features"
          ]
        }
      }
    });
    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty architectural response returned from Gemini.");
    }
    const parsedResponse = JSON.parse(resultText.trim());
    const portfolioCard = {
      id: "srv-" + Date.now(),
      url: cleanUrl,
      ...parsedResponse
    };
    res.json(portfolioCard);
  } catch (error) {
    console.error("Gemini server-side analysis failed:", error);
    res.status(500).json({ error: error.message || "Failed to analyze website due to technical resource bounds." });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully started at port ${PORT} in ${process.env.NODE_ENV || "development"} mode.`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
