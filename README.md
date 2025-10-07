# 📱 API Notificaciones SMS

API REST para envío de notificaciones SMS usando el servicio Háblame.

## 🚀 Actualizaciones Recientes

✅ **Vulnerabilidades de seguridad resueltas** (0 vulnerabilidades)
✅ **Dependencias actualizadas** a versiones estables
✅ **TypeScript configurado** con strict mode y ES2022
✅ **Código modernizado** con ES6+ imports y mejor tipado
✅ **Manejo de errores mejorado** con logging detallado
✅ **Validaciones añadidas** para variables de entorno y request body
✅ **Scripts de npm optimizados** para desarrollo y producción

## 📦 Versiones de Dependencias

### Producción
- `axios`: 1.12.2 (✅ actualizado)
- `cors`: 2.8.5 (✅ actualizado) 
- `dotenv`: 16.6.1 (✅ actualizado)
- `express`: 4.21.2 (✅ actualizado)
- `mysql2`: 3.15.1 (✅ actualizado)
- `js-sha512`: 0.9.0 (✅ actualizado)

### Desarrollo
- `typescript`: 5.9.3 (✅ actualizado)
- `@types/express`: 4.17.23 (✅ actualizado)
- `@types/cors`: 2.8.17 (✅ añadido)

## ⚙️ Configuración

1. **Copiar variables de entorno:**
   ```bash
   cp .env.template .env
   ```

2. **Configurar credenciales en `.env`:**
   ```env
   SMS_API=https://api101.hablame.co/api/sms/v2.1/send/
   SMS_ACCOUNT=account=TU_CUENTA&apiKey=TU_API_KEY&token=TU_TOKEN
   SERVIDOR=PRODUCCION
   NODE_ENV=production
   ```

## 🛠️ Instalación y Uso

```bash
# Instalar dependencias
npm install

# Desarrollo (con reconstrucción automática)
npm run build:watch

# En otra terminal para desarrollo
npm run dev

# Producción
npm run build
npm start

# Limpiar archivos compilados
npm run clean
```

## 📡 Endpoints

### `GET /`
Información del servidor y health check
```json
{
  "success": true,
  "message": "API Notificaciones SMS - Servidor: PRODUCCION",
  "timestamp": "2025-01-06T10:30:00.000Z",
  "version": "1.0.0"
}
```

### `GET /health`
Estado de salud de la API
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2025-01-06T10:30:00.000Z"
}
```

### `POST /notificarViaSMS`
Enviar SMS
```json
{
  "toNumber": "573001234567",
  "content": "Tu mensaje aquí",
  "isFlash": false,
  "isPriority": true
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "message": "SMS enviado correctamente",
    "data": { /* respuesta del proveedor */ }
  },
  "timestamp": "2025-01-06T10:30:00.000Z"
}
```

## 🔧 Mejoras Implementadas

### Código
- ✅ Imports ES6 modernos
- ✅ Tipado TypeScript estricto
- ✅ Validación de variables de entorno
- ✅ Manejo robusto de errores
- ✅ Logging detallado con emojis
- ✅ Encoding URL para caracteres especiales
- ✅ Timeout y headers HTTP apropiados

### Configuración
- ✅ TypeScript con target ES2022
- ✅ Strict mode habilitado
- ✅ Source maps y declarations
- ✅ Scripts npm optimizados
- ✅ Exclusión de archivos innecesarios

### Seguridad
- ✅ 0 vulnerabilidades de seguridad
- ✅ Variables de entorno validadas
- ✅ Sanitización de inputs
- ✅ Headers de seguridad HTTP

## 📁 Estructura del Proyecto

```
API_NOTIFICAR/
├── src/
│   ├── app.ts              # Servidor principal
│   ├── hablame.service.ts  # Servicio SMS
│   └── type/
│       └── SMSHablame.ts   # Tipos y clases SMS
├── logs/                   # Logs de errores
├── dist/                   # Código compilado
├── .env                    # Variables de entorno
├── .env.template          # Template de configuración
├── package.json           # Dependencias y scripts
├── tsconfig.json          # Configuración TypeScript
└── README.md              # Este archivo
```

## 📋 Próximas Mejoras Sugeridas

### A Corto Plazo
- [ ] Añadir tests unitarios (Jest)
- [ ] Implementar rate limiting
- [ ] Añadir validación con Joi o Zod
- [ ] Dockerización

### A Largo Plazo  
- [ ] Migrar a Express 5.x (cuando sea estable)
- [ ] Actualizar a Multer 2.x
- [ ] Implementar cache Redis
- [ ] Métricas y monitoreo

## 🚨 Monitoreo

Los logs se guardan en:
- `logs/errors.log` - Errores de la aplicación
- Console output - Logs en tiempo real con timestamps

## 🔗 Enlaces Útiles

- [Documentación Háblame SMS](https://www.hablame.co)
- [Express.js Docs](https://expressjs.com/)
- [TypeScript Docs](https://www.typescriptlang.org/)