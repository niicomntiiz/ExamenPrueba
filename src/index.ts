// index.ts
import express from "express";
import cors from "cors";
import axios from "axios"; // Cliente HTTP para la parte 2

const app = express();
const port = 3000;

// Middleware para poder leer JSON en el body de las peticiones POST
app.use(cors());
app.use(express.json());

// ---- Tipo Team ----
type Team = {
  id: number;
  name: string;
  city: string;
  titles: number;
};

// ---- Array inicial de equipos ----
let teams: Team[] = [
  { id: 1, name: "Lakers", city: "Los Angeles", titles: 17 },
  { id: 2, name: "Celtics", city: "Boston", titles: 17 },
];

// ---- Rutas ----

// 1️⃣ GET /teams -> listar todos los equipos
app.get("/teams", (req, res) => {
  res.json(teams);
});

// 2️⃣ GET /teams/:id -> obtener un equipo por su ID
app.get("/teams/:id", (req, res) => {
  const id = Number(req.params.id);
  const team = teams.find((t) => t.id === id);

  if (team) {
    res.json(team);
  } else {
    res.status(404).json({ message: "Equipo no encontrado" });
  }
});

// 3️⃣ POST /teams -> crear un nuevo equipo
app.post("/teams", (req, res) => {
  const { name, city, titles } = req.body;

  // Validación básica
  if (!name || !city || typeof titles !== "number") {
    return res.status(400).json({ message: "Datos inválidos" });
  }

  // Generar nuevo ID (simple)
  const newId = teams.length > 0 ? teams[teams.length - 1].id + 1 : 1;

  const newTeam: Team = {
    id: newId,
    name,
    city,
    titles,
  };

  teams.push(newTeam);
  res.status(201).json(newTeam);
});

// 4️⃣ DELETE /teams/:id -> eliminar un equipo por ID
app.delete("/teams/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = teams.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Equipo no encontrado" });
  }

  teams.splice(index, 1); // elimina el equipo
  res.status(200).json({ message: "Equipo eliminado correctamente" });
});

// ---- Arrancar el servidor ----
app.listen(port, async () => {
  console.log(`Servidor iniciado en http://localhost:${port}`);

  // Esperar 1 segundo para que el servidor esté listo
  await new Promise((r) => setTimeout(r, 1000));

  // Ejecutar el cliente axios
  await testApi();
});

// ---- Parte 2: Cliente con Axios ----
async function testApi() {
  try {
    console.log("\n📍 Obteniendo lista inicial de equipos:");
    let res = await axios.get(`http://localhost:${port}/teams`);
    console.log(res.data);

    console.log("\n📍 Añadiendo nuevo equipo (Bulls):");
    const newTeam = { name: "Bulls", city: "Chicago", titles: 6 };
    res = await axios.post(`http://localhost:${port}/teams`, newTeam);
    const created = res.data;
    console.log("Creado:", created);

    console.log("\n📍 Lista tras añadir:");
    res = await axios.get(`http://localhost:${port}/teams`);
    console.log(res.data);

    console.log(`\n📍 Eliminando equipo con id ${created.id}:`);
    await axios.delete(`http://localhost:${port}/teams/${created.id}`);

    console.log("\n📍 Lista final:");
    res = await axios.get(`http://localhost:${port}/teams`);
    console.log(res.data);

    console.log("\n✅ Prueba completada con éxito.");
  } catch (error: any) {
    console.error("❌ Error en testApi:", error.message);
  }
}