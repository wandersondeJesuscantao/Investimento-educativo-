import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("investpulse.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    published_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS education (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    term TEXT NOT NULL,
    definition TEXT NOT NULL,
    category TEXT NOT NULL
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/news", (req, res) => {
    const news = db.prepare("SELECT * FROM news ORDER BY published_at DESC").all();
    res.json(news);
  });

  app.post("/api/news", (req, res) => {
    const { title, content, category } = req.body;
    const info = db.prepare("INSERT INTO news (title, content, category) VALUES (?, ?, ?)").run(title, content, category);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/news/:id", (req, res) => {
    const { id } = req.params;
    const { title, content, category } = req.body;
    db.prepare("UPDATE news SET title = ?, content = ?, category = ? WHERE id = ?").run(title, content, category, id);
    res.json({ success: true });
  });

  app.delete("/api/news/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM news WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.get("/api/education", (req, res) => {
    const terms = db.prepare("SELECT * FROM education").all();
    res.json(terms);
  });

  app.post("/api/education", (req, res) => {
    const { term, definition, category } = req.body;
    const info = db.prepare("INSERT INTO education (term, definition, category) VALUES (?, ?, ?)").run(term, definition, category);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/education/:id", (req, res) => {
    const { id } = req.params;
    const { term, definition, category } = req.body;
    db.prepare("UPDATE education SET term = ?, definition = ?, category = ? WHERE id = ?").run(term, definition, category, id);
    res.json({ success: true });
  });

  app.delete("/api/education/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM education WHERE id = ?").run(id);
    res.json({ success: true });
  });

  // Seed data if empty
  const newsCount = db.prepare("SELECT COUNT(*) as count FROM news").get() as { count: number };
  if (newsCount.count === 0) {
    db.prepare("INSERT INTO news (title, content, category) VALUES (?, ?, ?)").run(
      "Bitcoin atinge nova máxima histórica",
      "O Bitcoin superou as expectativas do mercado hoje, impulsionado por adoção institucional crescente.",
      "Crypto"
    );
    db.prepare("INSERT INTO news (title, content, category) VALUES (?, ?, ?)").run(
      "Bolsas Americanas fecham em alta",
      "O S&P 500 e o Nasdaq registraram ganhos significativos após dados de inflação virem abaixo do esperado.",
      "Stocks"
    );
  }

  const eduCount = db.prepare("SELECT COUNT(*) as count FROM education").get() as { count: number };
  if (eduCount.count === 0) {
    db.prepare("INSERT INTO education (term, definition, category) VALUES (?, ?, ?)").run(
      "Inflação",
      "O aumento generalizado dos preços de bens e serviços em uma economia durante um período de tempo.",
      "Básico"
    );
    db.prepare("INSERT INTO education (term, definition, category) VALUES (?, ?, ?)").run(
      "Blockchain",
      "Um registro digital descentralizado e imutável que armazena transações em blocos encadeados.",
      "Cripto"
    );
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
