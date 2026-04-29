import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import cloudinary from "cloudinary";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

cloudinary.v2.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  // ⚠️ multer chỉ dùng memory (KHÔNG lưu disk)
  const storage = multer.memoryStorage();
  const upload = multer({ storage });

  // --- HEALTH ---
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // --- UPLOAD MANGA ---
  app.post("/api/manga/upload", upload.array("pages"), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const uploadPromises = files.map((file) => {
        return new Promise((resolve, reject) => {
          cloudinary.v2.uploader
            .upload_stream(
              {
                folder: "manga",
              },
              (error, result) => {
                if (error) return reject(error);
                resolve(result?.secure_url);
              }
            )
            .end(file.buffer);
        });
      });

      const urls = await Promise.all(uploadPromises);

      const mangaData = {
        id: Date.now().toString(),
        title: req.body.title || "Untitled Manga",
        uploadDate: new Date().toISOString(),
        pages: urls,
      };

      res.json(mangaData);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- VITE DEV / PROD ---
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
