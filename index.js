import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());

const SHEET_ID = "16QDWjAnuX5yngLuy0w7m_fZQId1mMDrOf3uaMeB04lU";

app.get("/api", async (req, res) => {
  const guia = req.query.guia;
  if (!guia) {
    return res.status(400).json({ error: "Falta el número de guía" });
  }

  try {
    // URL público con gviz para tu hoja
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&tq=SELECT A, B, C`;
    const response = await fetch(url);
    const text = await response.text();

    // El JSON viene envuelto, necesitamos extraerlo
    const json = JSON.parse(text.substr(text.indexOf("({")+1).slice(0, -2));

    const rows = json.table.rows.map(r => ({
      guia: r.c[0]?.v,
      estado: r.c[1]?.v,
      ultima_actualizacion: r.c[2]?.v
    }));

    const paquete = rows.find(r => r.guia == guia);
    if (!paquete) {
      return res.json({ respuesta: "Guía no encontrada." });
    }

    res.json({
      respuesta: `El paquete con número ${paquete.guia} se encuentra en estado ${paquete.estado}. Última actualización: ${paquete.ultima_actualizacion}.`
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error consultando la base de datos." });
  }
});

app.listen(3000, () => console.log("✅ Servidor de rastreo listo en puerto 3000"));
