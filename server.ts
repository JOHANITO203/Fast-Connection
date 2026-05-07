/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { AuthService } from "./src/server/authService.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API ROUTES ---

  // Démarrer une Fast Connection
  app.post("/api/auth/fast/start", async (req, res) => {
    try {
      const result = await AuthService.startFastConnection(req.body);
      
      // Create session
      const session = await AuthService.createSession(result.user.id, result.profile_space.id);
      
      // Set Session Cookie (HttpOnly)
      res.cookie('fast_session', session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
      });

      res.json(result);
    } catch (error) {
      console.error("Fast Start Error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // Vérifier statut
  app.get("/api/auth/fast/status", (req, res) => {
    // Session check logic here
    res.json({ status: "checking" });
  });

  // Demander un challenge
  app.post("/api/auth/fast/challenge", async (req, res) => {
    const { device_id } = req.body;
    try {
      const nonce = await AuthService.generateChallenge(device_id);
      res.json({ nonce });
    } catch (e) {
      res.status(400).json({ error: "Could not generate challenge" });
    }
  });

  // Reconnecter
  app.post("/api/auth/fast/reconnect", async (req, res) => {
    try {
      const result = await AuthService.reconnectDevice(req.body);
      const session = await AuthService.createSession(result.user.id, result.profile_space.id);
      
      res.cookie('fast_session', session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
      });

      res.json(result);
    } catch (e) {
      res.status(401).json({ error: e instanceof Error ? e.message : "Unauthorized" });
    }
  });

  // Link Google (Upgrade) - Mock flow for V1
  app.post("/api/auth/google/upgrade", async (req, res) => {
    // In a real flow, this would be an OAuth callback
    // For V1, we simulate the link
    res.json({ status: "linked", provider: "google" });
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Fast Connection Server running on http://localhost:${PORT}`);
  });
}

startServer();
