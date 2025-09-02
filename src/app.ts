import { HablameService, ISMSHablame } from "./hablame.service";
import { Request, Response, NextFunction } from "express";
// import {  SERVIDOR } from "./config.js";
const SERVIDOR = process.env.SERVIDOR;
const cors = require("cors");
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 6120;

// Middleware para manejo de CORS
const allowedOrigins = [

  // red de TIGO
  "http://201.236.243.161:3070",
  "http://201.236.243.161:5173",

  "http://192.168.1.150:3070",
  "http://192.168.1.150:5173",

  // red de CLARO
  "http://186.87.165.129:3070",
  "http://186.87.165.129:5173",
  

  "http://192.168.0.150:3070",
  "http://192.168.0.150:5173",
  "http://181.62.138.185:6102",

  "http://localhost:5173",

];
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: "HEAD,POST",
    credentials: true,
  })
);

// Middleware para parseo de JSON
app.use(express.json());

// Middleware para manejo de errores
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  
  // Guardar el error en el archivo de log
  const logPath = path.join(__dirname, "logs", "errors.log");
  const errorMessage = `${new Date().toISOString()} - Error: ${err.message}\n`;
  
  fs.appendFile(logPath, errorMessage, (error) => {
    if (error) {
      console.error("Error al guardar el error en el archivo de log:", error);
    } 
  });
  
  // Enviar una respuesta adecuada al cliente
  res.status(500).json({
    error: {
      message: err.message,
      status: 500,
    },
  });
});

// Ruta de prueba
app.get("/", (req, res) => {
  res.status(200).send(`Hablame ${SERVIDOR}`);
});

const servicioNotif = new HablameService();

// Ruta para enviar SMS
app.post("/notificarViaSMS", async (req: Request, res: Response) => {
  const smsMensajeHablame: ISMSHablame = req.body;
 //console.log( smsMensajeHablame);
 res.status(200).send(await servicioNotif.sendSms(smsMensajeHablame));
 console.log("salio un mensaje");
});

app.listen(PORT, () => {
  console.log(`hablame node 20. sin db`);
});
