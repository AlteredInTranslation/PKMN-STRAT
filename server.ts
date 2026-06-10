/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined. Please configure it in your Secrets / Env Panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Helper to run content generation with exponential backoff retry for transient API issues and premium fallback models
async function generateContentWithRetry(ai: GoogleGenAI, params: any, retries = 3, baseDelay = 1200): Promise<any> {
  const modelsToTry = [params.model || "gemini-3.5-flash", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const currentModel of modelsToTry) {
    let delay = baseDelay;
    console.log(`[Gemini API] Attempting generation with model: ${currentModel}`);
    
    // update the model parameter in params for this attempt
    const activeParams = { ...params, model: currentModel };

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        return await ai.models.generateContent(activeParams);
      } catch (error: any) {
        lastError = error;
        console.warn(`[Gemini API] Model ${currentModel} - Attempt ${attempt} of ${retries} failed. Error:`, error);
        
        const errorMessage = String(error?.message || "").toLowerCase();
        const status = String(error?.status || "").toUpperCase();
        const code = error?.code || error?.status;
        
        const isTransient = 
          status === "UNAVAILABLE" ||
          status === "RESOURCE_EXHAUSTED" ||
          code === 503 ||
          code === 429 ||
          errorMessage.includes("demand") ||
          errorMessage.includes("overloaded") ||
          errorMessage.includes("temporary") ||
          errorMessage.includes("spike") ||
          errorMessage.includes("rate limit");

        // If it is a transient error and we have remaining attempts on this model, wait and retry
        if (isTransient && attempt < retries) {
          console.warn(`[Gemini API] Transient error detected. Retrying ${currentModel} in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          delay = Math.floor(delay * 2.2);
        } else {
          // Break inner loop to try the fallback model if available, or bubble up if we are out of models
          break;
        }
      }
    }
    
    console.warn(`[Gemini API] Model ${currentModel} exhausted. Moving to fallback if available.`);
  }

  // If both models exhausted all their retries
  throw lastError || new Error("All generative models exhausted retries due to transient server overload.");
}

// API endpoint to analyze synergy
app.post("/api/analyze-synergy", async (req, res) => {
  try {
    const { selectedTypes } = req.body;
    if (!selectedTypes || !Array.isArray(selectedTypes) || selectedTypes.length === 0) {
      return res.status(400).json({ error: "selectedTypes is required and must be a non-empty array of strings." });
    }

    const ai = getGeminiClient();

    const prompt = `Below is a list of Pokémon Types currently represented in a trainer's party:
${selectedTypes.join(", ")}

Please analyze the type synergy of this team. Recommend exactly 3 highly complementary type combinations (can be single types or dual-type combinations) that would have excellent defensive and offensive synergy if added to the team in Pokémon Infinite Fusion.

CRITICAL BALANCING DIRECTIVES (In order of priority):
1. PURE TYPE MATCHUP SYNERGY (Primary Priority): Focus entirely on type-versus-type mathematics. Recommend type combinations that defensively resist or are immune to the offensive types that currently threaten the user's input types, and that cover mutual team weaknesses. Do NOT recommend based on Smogon, VGC, or real-world competitive meta-Pokémon tiers.
2. INFINITE FUSION MECHANICS (Secondary Priority): Frame the recommendations in terms of how fusing these proposed types together can eliminate weak spots. For example, mention how fusing a type with Levitate (e.g. Ground immunity) or Flash Fire (e.g. Fire immunity) optimizes the typing's math.
3. REASONING REQUIREMENTS: Explicitly explain the mathematical benefits of the recommended types against the inputs (e.g., "The input team is weak to Ground, so adding a Flying or Grass type provides a key resistance or immunity").

For each of the 3 recommendations, provide:
1. The strategic reasoning (explaining explicitly how this combo mathematically neutralizes the exact defensive vulnerabilities of the current roster of types).
2. The specific types of attacking moves/threats that this recommendation covers/mitigates.
3. The types it targets super-effectively.
4. A list of exactly 3 notable base Pokémon matching the recommended type or types that are exceptionally fun or powerful fusion materials (highlighting their base stats, standard abilities to inherit, and how they can be fused with other types to cover weaknesses).`;

    const result = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert Pokemon Infinite Fusion type-synergy calculator. Provide deeply helpful, precise, and mathematical matchup advice from a typing perspective, with an elegant, direct, and professional tone.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              description: "List of exactly 3 type synergy recommendations.",
              items: {
                type: Type.OBJECT,
                properties: {
                  recommendedTypes: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "One or two Types (e.g. ['Water', 'Fairy']) forming the recommended combination."
                  },
                  reasoning: {
                    type: Type.STRING,
                    description: "Specific strategic explanation of how this recommended combo solves specific defensive or offensive challenges for the user's existing type list."
                  },
                  weaknessesCovered: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Specific types or threats that this combo addresses defensively or defensively counters."
                  },
                  offensiveCoverage: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Types that are hit super-effectively by this combination's standard STAB moves."
                  },
                  notablePokemon: {
                    type: Type.ARRAY,
                    description: "3 highly viable Pokémon matching either of or both recommended types.",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING, description: "Name of the Pokémon (e.g. Gholdengo)" },
                        types: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Types of this Pokémon (e.g. ['Steel', 'Ghost'])" },
                        baseStatsTotal: { type: Type.INTEGER, description: "Base Stats Total of the Pokémon" },
                        viability: { type: Type.STRING, description: "Expert explanation of why they are competitively strong, including active strategies." },
                        abilities: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Their standard competitive abilities." },
                        notableRole: { type: Type.STRING, description: "Strategic role (e.g. Hazards Lead, Bulky Sweeper, Special Wallbreaker)" }
                      },
                      required: ["name", "types", "baseStatsTotal", "viability", "abilities", "notableRole"]
                    }
                  }
                },
                required: ["recommendedTypes", "reasoning", "weaknessesCovered", "offensiveCoverage", "notablePokemon"]
              }
            }
          },
          required: ["recommendations"]
        }
      }
    });

    const text = result.text;
    if (!text) {
      throw new Error("No response returned from the Gemini AI model.");
    }

    try {
      const parsed = JSON.parse(text);
      return res.json(parsed);
    } catch (parseErr) {
      console.error("Failed to parse Gemini response as JSON. Content:", text);
      return res.status(500).json({ error: "Failed to parse recommendation output", raw: text });
    }
  } catch (error: any) {
    console.error("Synergy Analysis Route Error:", error);
    return res.status(500).json({ error: error.message || "An error occurred during analysis." });
  }
});

// Start developer or production client rendering server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
