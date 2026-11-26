import express from "express";
import dotenv from "dotenv";
import router from "./src/router/index.js";
import pool from "./src/config/database.js";

const app = express();

dotenv.config();

try {
  // Test the database connection
  const connection = await pool.getConnection();
  console.log("Connected to the database");
  connection.release();
} catch (error) {
  console.error("Error connecting to the database:", error);
}

const frontendOrigin = process.env.FRONTEND_ORIGIN ||
  (process.env.NODE_ENV === "production" ? undefined : "http://localhost:5173");

app.use((req, res, next) => {
  res.vary("Origin");
  if (!frontendOrigin || req.get("Origin") !== frontendOrigin) return next();

  res.set("Access-Control-Allow-Origin", frontendOrigin);
  res.set("Access-Control-Allow-Credentials", "true");
  if (req.method === "OPTIONS" && req.get("Access-Control-Request-Method")) {
    res.set("Access-Control-Allow-Methods", "GET, HEAD, POST, PUT, PATCH, DELETE");
    res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());
app.use(router);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

// get tables 
app.get('/tables', async (req, res) => {
  try {
    const [rows] = await pool.query('SHOW TABLES');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching tables:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

//test

const port = Number(process.env.PORT) || 3000;

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body." });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }

  console.error("Request failed", error.code ?? error.name);
  return res.status(500).json({ error: "Internal server error." });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
