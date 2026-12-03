const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Conexión a Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

const MODULOS_PERMITIDOS = [
  "pacientes",
  "citas",
  "historias",
  "facturacion",
  "inventario"
];

app.get("/", (req, res) => {
  res.json({
    message: "API Clínica Vitalis activa y conectada a Supabase",
    status: "ok"
  });
});

// Middleware para validar que la tabla exista
function validarModulo(req, res, next) {
  const { modulo } = req.params;
  if (!MODULOS_PERMITIDOS.includes(modulo)) {
    return res.status(400).json({ message: "Módulo no válido" });
  }
  next();
}

// OBTENER TODOS LOS REGISTROS DE UN MÓDULO
app.get("/api/:modulo", validarModulo, async (req, res) => {
  const { modulo } = req.params;
  const { data, error } = await supabase
    .from(modulo)
    .select("*")
    .order("id", { ascending: true });

  if (error) return res.status(500).json({ message: error.message });
  res.json(data);
});

// CREAR UN NUEVO REGISTRO
app.post("/api/:modulo", validarModulo, async (req, res) => {
  const { modulo } = req.params;
  const payload = { ...req.body };
  delete payload.id; // Supabase autogenera el ID incremental

  const { data, error } = await supabase
    .from(modulo)
    .insert([payload])
    .select()
    .single();

  if (error) return res.status(500).json({ message: error.message });
  res.status(201).json(data);
});

// ACTUALIZAR UN REGISTRO POR ID
app.put("/api/:modulo/:id", validarModulo, async (req, res) => {
  const { modulo, id } = req.params;
  const payload = { ...req.body };
  delete payload.id;

  const { data, error } = await supabase
    .from(modulo)
    .update(payload)
    .eq("id", Number(id))
    .select()
    .single();

  if (error) return res.status(500).json({ message: error.message });
  res.json(data);
});

// ELIMINAR UN REGISTRO POR ID
app.delete("/api/:modulo/:id", validarModulo, async (req, res) => {
  const { modulo, id } = req.params;
  const { error } = await supabase
    .from(modulo)
    .delete()
    .eq("id", Number(id));

  if (error) return res.status(500).json({ message: error.message });
  res.json({ message: "Registro eliminado correctamente" });
});

app.listen(PORT, () => {
  console.log(`API Clínica Vitalis funcionando en http://localhost:${PORT}`);
});