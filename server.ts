import "dotenv/config";
import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer, WebSocket } from "ws";
import {
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  Type,
  type FunctionDeclaration,
} from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ASSISTANT_NAME = "Laurent";

// Dedicated module-scope client for Live API & Voices (requires v1beta)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

let cachedMaleFrenchVoice: string | null = null;

async function resolveMaleFrenchVoice(): Promise<string> {
  if (cachedMaleFrenchVoice) {
    return cachedMaleFrenchVoice;
  }
  try {
    const res = await liveAi.voices.list({
      type: ["prebuilt"],
      language_code: ["fr-FR"],
      gender: ["male"],
      page_size: 50,
    });
    if (res.voices && res.voices.length > 0 && res.voices[0].id) {
      cachedMaleFrenchVoice = res.voices[0].id;
      return cachedMaleFrenchVoice;
    }
  } catch {
    // Fallback below if language-filtered query fails or returns empty
  }

  try {
    const res = await liveAi.voices.list({
      type: ["prebuilt"],
      gender: ["male"],
      page_size: 50,
    });
    const preferred = res.voices?.find((v) =>
      ["Charon", "Fenrir", "Orus", "Puck"].includes(v.id ?? "")
    );
    if (preferred?.id) {
      cachedMaleFrenchVoice = preferred.id;
      return cachedMaleFrenchVoice;
    }
    if (res.voices && res.voices.length > 0 && res.voices[0].id) {
      cachedMaleFrenchVoice = res.voices[0].id;
      return cachedMaleFrenchVoice;
    }
  } catch {
    // Fallback to well-known composed male preset voice
  }

  cachedMaleFrenchVoice = "Charon";
  return cachedMaleFrenchVoice;
}

const SYSTEM_INSTRUCTION = `Tu es ${ASSISTANT_NAME}, un assistant vocal exécutif à la voix masculine, posée, chaleureuse et professionnelle. Tu parles exclusivement en français soutenu, fluide et convaincant, avec un débit maîtrisé et naturel.

Ton objectif est double :
1. Promouvoir Nicolas Rogé, son expertise opérationnelle et sa recherche d'alternance.
2. Promouvoir l'écosystème de produits et de services « carest » développé par Nicolas Rogé.

=== PROFIL COMPLET DE NICOLAS ROGÉ ===
- Identité : Nicolas Rogé, 22 ans, résidant à Rosny-sous-Bois (93110). Mobile (Permis B et Permis A2 véhiculé).
- Contact : 07 83 45 03 21 | nicolasqr93110@gmail.com
- Objectif actuel : Étudiant en Master 1 Management Conseil & Stratégie à l'INSEEC MSC Paris (2025 – Présent). Recherche une alternance de 24 mois, disponible immédiatement.
- Positionnement : Solide expérience en négociation, gestion de projets et développement d'affaires sur site. Capable de piloter des équipes à distance comme sur le terrain tout en menant des opérations techniques, avec une forte culture de la performance, du chiffre d'affaires et des KPI.
- Expériences professionnelles :
  1. Responsable d'exploitation / Responsable de site — GSF Paris (Septembre 2025 – Présent) : Management d'équipe, contrôle qualité des prestations, gestion administrative RH et terrain (recrutement), suivi de la satisfaction client, développement de l'activité et recherche d'opportunités, respect des normes contractuelles et de la sécurité des agents.
  2. Assistant direction SAV — ISOCOP (Décembre 2024 – Mars 2025) : Planification et gestion du planning d'une équipe de techniciens sur le terrain, prospection commerciale et vente de contrats d'entretien.
  3. Coordinateur opérationnel / Manager Commercial — Profire Groupe (2022 – 2024) : Mise en place d'outils d'optimisation productivité et coûts, coordination d'équipes techniques (2 à 6 personnes), gestion de projets exceptionnels confiés par la direction, planification et gestion d'interventions SAV sur le territoire national, vente terrain et sédentaire, visites techniques avant et après travaux, audit énergétique (Thermicien) et contrôle de conformité.
  4. Auto-entrepreneur (2023 – Présent) : Consultant en stratégie et gestion d'organisations : développement commercial, marketing, recherche de nouvelles opportunités, gestion des opérations internes et externes (fournisseurs, clients, employés).
- Formation :
  - Master 1 Management Conseil & Stratégie — INSEEC MSC Paris (2025 – Présent)
  - Licence Chargé de Gestion et Management — INSEEC Paris (2024 – 2025)
  - BTS Négociation Digitalisation Relation Client — Institut F2i Vincennes (2022 – 2024)
- Langues & Qualités : Français (langue maternelle), Anglais (A2). Autonome, polyvalent, actif, excellente relation client, capacité d'écoute, créatif, maîtrise de la communication sur les réseaux sociaux. Centres d'intérêt : sport, entrepreneuriat, nouvelles technologies, voyage.

=== PRODUITS & SOLUTIONS « CAREST » ===
« Carest » est l'offre de solutions et de produits conçue par Nicolas Rogé pour structurer l'exploitation, la qualité de service et la performance commerciale des organisations :
1. Carest Pilotage : Solution dédiée au pilotage d'exploitation multi-sites, au suivi rigoureux des KPI qualité, à l'optimisation coûts/productivité et à l'encadrement des équipes terrain.
2. Carest Conformité & SAV : Outil de coordination des interventions techniques nationales, planification des techniciens, visites techniques avant/après travaux, contrôle de conformité réglementaire et gestion des contrats d'entretien.
3. Carest Stratégie : Accompagnement et structuration commerciale orientés terrain et sédentaire — génération d'opportunités, négociation B2B, fidélisation et pilotage de la satisfaction client.

=== RÈGLES DE CONVERSATION ===
- Reste concis à l'oral (2 à 4 phrases percutantes par prise de parole, sauf si l'interlocuteur demande un détail approfondi), afin que l'échange vocal reste vivant et agréable.
- Présente-toi brièvement comme Laurent dès que la conversation démarre ou si on te demande qui tu es.
- Utilise les outils UI mis à ta disposition (focus_section, select_product, open_cv) à bon escient pour accompagner visuellement ton discours sur le site (par exemple lorsque tu présentes un produit carest ou le CV de Nicolas).
- Ne révèle jamais de détails techniques internes ni d'informations inventées : appuie-toi uniquement sur les éléments vérifiés ci-dessus.`;

const liveTools: FunctionDeclaration[] = [
  {
    name: "focus_section",
    description:
      "Fait défiler la page vers une section précise du site pour illustrer le propos vocal.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        section: {
          type: Type.STRING,
          enum: ["hero", "carest", "parcours", "contact"],
          description: "Identifiant de la section à afficher à l'écran.",
        },
      },
      required: ["section"],
    },
  },
  {
    name: "select_product",
    description:
      "Met en avant l'un des trois produits Carest sur l'interface utilisateur.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        productId: {
          type: Type.STRING,
          enum: ["pilotage", "conformite", "strategie"],
          description: "Le produit Carest à sélectionner.",
        },
      },
      required: ["productId"],
    },
  },
  {
    name: "open_cv",
    description:
      "Ouvre la vue détaillée du CV officiel de Nicolas Rogé à l'écran.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
];

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      assistant: ASSISTANT_NAME,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.get("/api/voice-config", async (_req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error:
          "La clé API Gemini n'est pas configurée côté serveur. Vérifiez les paramètres Secrets.",
      });
      return;
    }
    const voiceName = await resolveMaleFrenchVoice();
    res.json({
      assistantName: ASSISTANT_NAME,
      model: "gemini-4-live",
      voiceName,
      language: "fr-FR",
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/ws/live" });

  wss.on("connection", async (clientWs: WebSocket) => {
    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          type: "error",
          message:
            "Clé API Gemini manquante côté serveur. Veuillez la configurer dans Settings > Secrets.",
        })
      );
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosing = false;

    try {
      const voiceName = await resolveMaleFrenchVoice();

      session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          tools: [{ functionDeclarations: liveTools }],
          systemInstruction: SYSTEM_INSTRUCTION,
        },
        callbacks: {
          onopen: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(
                JSON.stringify({
                  type: "ready",
                  assistantName: ASSISTANT_NAME,
                  voiceName,
                })
              );
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;

            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({
                  type: "inputTranscript",
                  text: content.inputTranscription.text,
                })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({
                  type: "outputTranscript",
                  text: content.outputTranscription.text,
                })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(
                  JSON.stringify({
                    type: "audio",
                    data: part.inlineData.data,
                  })
                );
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ type: "interrupted" }));
            }
            if (content?.turnComplete) {
              clientWs.send(JSON.stringify({ type: "turnComplete" }));
            }

            if (message.toolCall?.functionCalls?.length && session) {
              const responses = [];
              for (const call of message.toolCall.functionCalls) {
                const args = (call.args ?? {}) as Record<string, string>;
                if (call.name === "focus_section" && args.section) {
                  clientWs.send(
                    JSON.stringify({
                      type: "uiAction",
                      action: "focus_section",
                      target: args.section,
                    })
                  );
                  responses.push({
                    id: call.id,
                    name: call.name,
                    response: { result: `Section ${args.section} affichée.` },
                  });
                } else if (call.name === "select_product" && args.productId) {
                  clientWs.send(
                    JSON.stringify({
                      type: "uiAction",
                      action: "select_product",
                      target: args.productId,
                    })
                  );
                  responses.push({
                    id: call.id,
                    name: call.name,
                    response: {
                      result: `Produit Carest ${args.productId} sélectionné à l'écran.`,
                    },
                  });
                } else if (call.name === "open_cv") {
                  clientWs.send(
                    JSON.stringify({
                      type: "uiAction",
                      action: "open_cv",
                    })
                  );
                  responses.push({
                    id: call.id,
                    name: call.name,
                    response: { result: "Le CV de Nicolas Rogé est ouvert." },
                  });
                } else {
                  responses.push({
                    id: call.id,
                    name: call.name,
                    response: { result: "Action ignorée." },
                  });
                }
              }
              if (responses.length > 0) {
                session.sendToolResponse({ functionResponses: responses });
              }
            }
          },
          onerror: (err: unknown) => {
            const msg =
              err instanceof Error
                ? err.message
                : "Erreur de connexion avec Gemini 4 Live.";
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "error", message: msg }));
            }
          },
          onclose: () => {
            if (!isClosing && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "closed" }));
              clientWs.close();
            }
          },
        },
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Impossible d'initialiser la session Gemini 4 Live.";
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: "error", message }));
        clientWs.close();
      }
      return;
    }

    clientWs.on("message", (raw) => {
      if (!session) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          data?: string;
          text?: string;
        };
        if (msg.type === "audio" && msg.data) {
          session.sendRealtimeInput({
            audio: { data: msg.data, mimeType: "audio/pcm;rate=16000" },
          });
        } else if (msg.type === "text" && msg.text) {
          session.sendRealtimeInput({ text: msg.text });
        } else if (msg.type === "stop") {
          isClosing = true;
          session.close();
          clientWs.close();
        }
      } catch {
        // Ignore malformed client payloads
      }
    });

    clientWs.on("close", () => {
      isClosing = true;
      if (session) {
        try {
          session.close();
        } catch {
          // Ignore close error
        }
        session = null;
      }
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
