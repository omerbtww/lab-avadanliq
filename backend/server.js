const express = require("express");
const { Pool } = require("pg");

const app = express();
const db = new Pool();

app.use(express.json());

function readEquipment(body) {
  const { name, category, room, status } = body ?? {};
  const fields = [name, category, room, status];

  if (fields.some((value) => typeof value !== "string" || !value.trim())) {
    return null;
  }

  return fields.map((value) => value.trim());
}

function readId(value) {
  const id = Number(value);

  if (!/^[0-9]+$/.test(value) || id < 1 || id > 2147483647) {
    return null;
  }

  return id;
}

app.get("/api/equipment", async (req, res, next) => {
  try {
    const result = await db.query(
      "SELECT id, name, category, room, status FROM equipment ORDER BY id"
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

app.post("/api/equipment", async (req, res, next) => {
  const fields = readEquipment(req.body);

  if (!fields) {
    return res.status(400).json({ error: "Bütün xanaları doldur" });
  }

  try {
    const result = await db.query(
      `INSERT INTO equipment (name, category, room, status)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, category, room, status`,
      fields
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.put("/api/equipment/:id", async (req, res, next) => {
  const id = readId(req.params.id);
  const fields = readEquipment(req.body);

  if (!id || !fields) {
    return res.status(400).json({
      error: "Düzgün ID yaz və bütün xanaları doldur",
    });
  }

  try {
    const result = await db.query(
      `UPDATE equipment
       SET name = $1, category = $2, room = $3, status = $4
       WHERE id = $5
       RETURNING id, name, category, room, status`,
      [...fields, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Avadanlıq tapılmadı" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/equipment/:id", async (req, res, next) => {
  const id = readId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Düzgün ID yaz" });
  }

  try {
    const result = await db.query(
      "DELETE FROM equipment WHERE id = $1",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Avadanlıq tapılmadı" });
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON formatı yanlışdır" });
  }

  console.error(error.message);
  res.status(500).json({ error: "Serverdə xəta baş verdi" });
});

app.listen(3000, "127.0.0.1", () => {
  console.log("Backend 3000 portunda işləyir");
});

