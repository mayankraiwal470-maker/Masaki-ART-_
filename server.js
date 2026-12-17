import "dotenv/config";
import express from "express";
import multer from "multer";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 3000);
const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 2 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    cb(allowed.includes(file.mimetype) ? null : new Error("Please upload a JPG, PNG, or WEBP image."), allowed.includes(file.mimetype));
  }
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many AI requests. Please wait a minute and try again." }
});

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    const error = new Error("The server owner must add OPENAI_API_KEY to the .env file.");
    error.status = 503;
    throw error;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function imageData(file) {
  return `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
}

function extractText(response) {
  if (response.output_text) return response.output_text;
  for (const item of response.output || []) {
    for (const content of item.content || []) {
      if (content.type === "output_text") return content.text;
    }
  }
  throw new Error("The AI returned no text.");
}

function parseJson(text) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

app.use(express.static(path.join(__dirname, "public")));
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.OPENAI_API_KEY), model });
});

app.post("/api/analyze", aiLimiter, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Upload a reference image first." });
    const medium = String(req.body.medium || "Watercolor").slice(0, 50);
    const level = String(req.body.level || "Beginner").slice(0, 30);
    const language = String(req.body.language || "English").slice(0, 30);

    const response = await getClient().responses.create({
      model,
      instructions: `You are Artist Academy, a careful and encouraging visual-art teacher. Analyze the actual uploaded image, not an imagined generic example. Be honest about uncertainty; do not invent objects or details. Give safe, age-appropriate art instruction. Respond in ${language}. Return valid JSON only, matching the requested schema. Avoid medical, identity, or sensitive inferences about people.`,
      input: [{
        role: "user",
        content: [
          { type: "input_text", text: `Analyze this exact reference image and teach a ${level} student to recreate it using ${medium}. Identify visible subjects and objects; main and secondary colors; likely light direction only if visually inferable; highlights, shadows, foreground, background; composition, relative proportions, textures, and portrait skin-tone color families only when applicable. Give practical medium-specific instructions. For watercolor include approximate pigment-to-water guidance as ranges and explain that brands/pigments vary. For other media give relevant material guidance. Return JSON with this exact structure:
{
 "title": "short lesson title",
 "analysis": "specific visual analysis grounded in the image",
 "palette": ["visible color and where it appears"],
 "composition": "specific layout and proportion observations",
 "light_and_shadow": "observed lighting; say unclear if unclear",
 "steps": [{"title":"step heading","instruction":"specific actionable instructions","visual_description":"what the learner should look for or sketch in this step"}],
 "materials": ["materials"],
 "watercolor_mix_notes": ["only if watercolor; otherwise empty array"],
 "layering_and_drying": "medium-specific advice",
 "mistakes": ["specific likely mistakes to avoid"],
 "uncertainties": ["details that cannot be confidently determined from this image"]
}
Create 6 to 9 steps. Mention locations relative to the image (for example upper-left, center, foreground). Never claim to have generated a visual demonstration image.`
          },
          { type: "input_image", image_url: imageData(req.file), detail: "high" }
        ]
      }],
      max_output_tokens: 2200
    });

    const data = parseJson(extractText(response));
    if (!Array.isArray(data.steps) || typeof data.analysis !== "string") {
      return res.status(502).json({ error: "AI response did not match the expected lesson format." });
    }
    res.json(data);
  } catch (error) { next(error); }
});

app.post("/api/feedback", aiLimiter, upload.fields([{ name: "reference", maxCount: 1 }, { name: "artwork", maxCount: 1 }]), async (req, res, next) => {
  try {
    const reference = req.files?.reference?.[0];
    const artwork = req.files?.artwork?.[0];
    if (!reference || !artwork) return res.status(400).json({ error: "Both the reference and finished artwork are required." });
    const medium = String(req.body.medium || "unspecified").slice(0, 50);

    const response = await getClient().responses.create({
      model,
      instructions: "You are a supportive art teacher. Compare the two supplied images: first is the reference, second is the student's artwork. Give constructive, specific feedback without harsh judgments. Do not pretend the images are identical or infer the student's age, identity, or personal traits. Return valid JSON only.",
      input: [{
        role: "user",
        content: [
          { type: "input_text", text: `Compare the student's ${medium} artwork (second image) with the reference (first image). Return JSON:
{"overall":"brief balanced summary","proportions":"specific comparison","colors":"specific comparison","shading":"specific comparison","composition":"specific comparison","technique":"medium-specific observations","suggestions":["3 to 5 prioritized next steps"]}
Only comment on differences actually visible. If an area is hard to compare, say so.` },
          { type: "input_image", image_url: imageData(reference), detail: "high" },
          { type: "input_image", image_url: imageData(artwork), detail: "high" }
        ]
      }],
      max_output_tokens: 1500
    });
    res.json(parseJson(extractText(response)));
  } catch (error) { next(error); }
});

app.use((err, _req, res, _next) => {
  console.error("Request error:", err.message);
  const status = err.status || (err instanceof multer.MulterError ? 400 : 500);
  res.status(status).json({
    error: status === 500 ? "The AI request failed. Check the server logs and API configuration." : err.message
  });
});

app.listen(port, () => console.log(`Artist Academy running at http://localhost:${port}`));
