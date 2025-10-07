import { sendSMSHablame, sendLegacySMS, HablameService, ISMSHablame } from "./hablame.service";
import { SMSRequest, LegacySMSRequest } from "./type/SMSHablame";
import { Request, Response, NextFunction } from "express";
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

// Configurar dotenv - especificar path explícito
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Debug: verificar que las variables se cargaron
console.log('🔧 Variables de entorno cargadas:');
console.log('- SMS_API:', process.env.SMS_API ? '✅ Configurada' : '❌ Faltante');
console.log('- SMS_API_KEY (X-Hablame-Key):', process.env.SMS_API_KEY ? '✅ Configurada' : '❌ Faltante');

// Validar variables de entorno requeridas
const SERVIDOR = process.env.SERVIDOR;
const requiredEnvVars = ['SMS_API', 'SMS_API_KEY'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error("❌ Error: Variables de entorno requeridas faltantes:", missingVars.join(', '));
  console.error("💡 Para API v5 necesitas: SMS_API, SMS_API_KEY (X-Hablame-Key)");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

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
    origin: function (origin: string | undefined, callback: (error: Error | null, success?: boolean) => void) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["HEAD", "POST"],
    credentials: true,
  })
);

// Middleware para parseo de JSON
app.use(express.json());

// Middleware de logging
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Crear directorio de logs si no existe
const logsDir = path.join(__dirname, "../logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Middleware para manejo de errores
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(`❌ Error: ${err.message}`);
  console.error(err.stack);
  
  // Guardar el error en el archivo de log
  const logPath = path.join(logsDir, "errors.log");
  const errorMessage = `${new Date().toISOString()} - ${req.method} ${req.path} - Error: ${err.message}\n`;
  
  fs.appendFile(logPath, errorMessage, (error) => {
    if (error) {
      console.error("❌ Error al guardar el error en el archivo de log:", error);
    } 
  });
  
  // Enviar una respuesta adecuada al cliente
  res.status(500).json({
    success: false,
    error: {
      message: process.env.NODE_ENV === 'production' ? 'Error interno del servidor' : err.message,
      status: 500,
      timestamp: new Date().toISOString()
    },
  });
});

// Ruta de prueba
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: `API Notificaciones SMS - Servidor: ${SERVIDOR || 'No configurado'}`,
    timestamp: new Date().toISOString(),
    version: "1.0.0"
  });
});

// Ruta de health check
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString()
  });
});

// Endpoint para probar métodos de autenticación
app.get("/test-auth", async (req: Request, res: Response) => {
  try {
    console.log('🧪 Iniciando prueba de autenticación...');
    
    // Importar función de test
    const { testHablameAuth } = await import("./hablame.service");
    await testHablameAuth();
    
    res.json({
      success: true,
      message: "Prueba de autenticación completada. Revisa los logs del servidor.",
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

const servicioNotif = new HablameService();

// Ruta para enviar SMS
app.post("/notificarViaSMS", async (req: Request, res: Response) => {
  try {
    console.log('📨 Nueva solicitud SMS recibida');
    console.log('📋 Body:', JSON.stringify(req.body, null, 2));

    // Validar campos requeridos para compatibilidad
    const { toNumber, content, isFlash, isPriority } = req.body;
    
    if (!toNumber || !content) {
      return res.status(400).json({
        success: false,
        error: 'Campos requeridos: toNumber, content',
        timestamp: new Date().toISOString()
      });
    }

    // Validar formato del número
    const phoneRegex = /^57\d{10}$|^\d{10}$/;
    if (!phoneRegex.test(toNumber.toString())) {
      return res.status(400).json({
        success: false,
        error: 'Formato de número inválido. Use: 573001234567 o 3001234567',
        timestamp: new Date().toISOString()
      });
    }

    // Asegurar formato correcto del número (agregar 57 si no lo tiene)
    const formattedNumber = toNumber.toString().startsWith('57') 
      ? toNumber.toString() 
      : `57${toNumber}`;

    // Convertir a formato de la nueva API
    const smsRequest: SMSRequest = {
      priority: isPriority ?? true,
      certificate: true,
      flash: isFlash ?? false,
      from: 'Finova',
      messages: [{
        to: formattedNumber,
        text: content.toString(),
        costCenter: 123 // Valor por defecto
      }]
    };

    console.log('🔄 Enviando a Háblame v5...');
    const result = await sendSMSHablame(smsRequest);

    // Mantener formato de respuesta similar al anterior para compatibilidad
    const response = {
      success: result.statusCode === 200,
      data: {
        success: result.statusCode === 200,
        message: result.statusMessage,
        data: result
      },
      timestamp: new Date().toISOString()
    };

    console.log('✅ SMS enviado exitosamente');
    res.json(response);

  } catch (error: any) {
    console.error('❌ Error en endpoint SMS:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      timestamp: new Date().toISOString()
    });
  }
});

// Nuevo endpoint para la API v5 nativa (opcional)
app.post('/sms/v5/send', async (req: Request, res: Response) => {
  try {
    console.log('📨 Nueva solicitud SMS v5 recibida');
    
    const smsRequest: SMSRequest = req.body;
    
    // Validaciones básicas
    if (!smsRequest.messages || !Array.isArray(smsRequest.messages) || smsRequest.messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Campo messages es requerido y debe ser un array no vacío',
        timestamp: new Date().toISOString()
      });
    }

    const result = await sendSMSHablame(smsRequest);
    res.json(result);

  } catch (error: any) {
    console.error('❌ Error en endpoint SMS v5:', error.message);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      timestamp: new Date().toISOString()
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 API Notificaciones SMS iniciada`);
  console.log(`📡 Servidor corriendo en puerto: ${PORT}`);
  console.log(`🏷️  Servidor: ${SERVIDOR || 'No configurado'}`);
  console.log(`⏰ Iniciado: ${new Date().toISOString()}`);
  console.log(`📝 Logs: ${path.join(__dirname, "../logs")}`);
});
