require("dotenv").config({ quiet: true });

const express = require("express");
const app = express();
const cors = require("cors");
const morgan = require("morgan");
const errorHandler = require("./middlewares/errorHandler");

// Middleware
app.use(express.json()); // Para leer JSON en las solicitudes
app.use(express.urlencoded({ extended: true })); // Para leer formularios URL encoded
app.use(cors()); // Permitir solicitudes de otros dominios
app.use(morgan("dev")); // detalles de cada petición

//importamos los módulos de rutas
const ticketRoutes = require("./routes/ticket.routes");
const notificationRoutes = require("./routes/notification.routes");

// Mensaje de prueba en la raíz
app.get("/", (req, res) => {
  res.send("¡Bienvenido a la API RESTful!");
});

//rutas bases
app.use("/tickets", ticketRoutes);
app.use("/notifications", notificationRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, (err) => {
  if (err) {
    console.error(`No se pudo iniciar el servidor: ${err.message}`);
    process.exit(1);
  }

  console.log(`Server running at http://localhost:${PORT}`);
});
