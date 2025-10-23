"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// index.ts
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const axios_1 = __importDefault(require("axios")); // Cliente HTTP para la parte 2
const app = (0, express_1.default)();
const port = 3000;
// Middleware para poder leer JSON en el body de las peticiones POST
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// ---- Array inicial de equipos ----
let teams = [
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
    }
    else {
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
    const newTeam = {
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
        let res = await axios_1.default.get(`http://localhost:${port}/teams`);
        console.log(res.data);
        console.log("\n📍 Añadiendo nuevo equipo (Bulls):");
        const newTeam = { name: "Bulls", city: "Chicago", titles: 6 };
        res = await axios_1.default.post(`http://localhost:${port}/teams`, newTeam);
        const created = res.data;
        console.log("Creado:", created);
        console.log("\n📍 Lista tras añadir:");
        res = await axios_1.default.get(`http://localhost:${port}/teams`);
        console.log(res.data);
        console.log(`\n📍 Eliminando equipo con id ${created.id}:`);
        await axios_1.default.delete(`http://localhost:${port}/teams/${created.id}`);
        console.log("\n📍 Lista final:");
        res = await axios_1.default.get(`http://localhost:${port}/teams`);
        console.log(res.data);
        console.log("\n✅ Prueba completada con éxito.");
    }
    catch (error) {
        console.error("❌ Error en testApi:", error.message);
    }
}
