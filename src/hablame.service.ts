import axios, { AxiosResponse } from 'axios';
import { SMSRequest, SMSResponse, LegacySMSRequest } from './type/SMSHablame';
import dotenv from "dotenv";
import path from "path"; 

// Configurar dotenv
dotenv.config({ path: path.resolve(__dirname, '../.env') });

console.log('🔄 Usando SOLO API Háblame v5');

// Validar variables de entorno requeridas SOLO para v5
const requiredEnvVars = ['SMS_API', 'SMS_API_KEY'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Variables de entorno faltantes para v5:', missingVars.join(', '));
  console.error('💡 Necesitas: SMS_API, SMS_API_KEY (X-Hablame-Key)');
  process.exit(1);
}

const smsConfig = {
  apiUrl: process.env.SMS_API!,
  apiKey: process.env.SMS_API_KEY!, // Esta es la X-Hablame-Key
  defaultFrom: process.env.SMS_FROM || 'Finova'
};

console.log('🔧 Configuración SMS v5:');
console.log('- API URL:', smsConfig.apiUrl);
console.log('- API Key:', smsConfig.apiKey.substring(0, 10) + '...');
console.log('- Default From:', smsConfig.defaultFrom);

// Función para probar TODOS los métodos de autenticación de X-Hablame-Key
async function testAllAuthMethods(request: SMSRequest): Promise<SMSResponse> {
  console.log('🔑 Probando métodos de autenticación X-Hablame-Key...');

  // Método 1: Header X-Hablame-Key (RECOMENDADO)
  const method1 = {
    name: 'X-Hablame-Key en Header (OFICIAL)',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-Hablame-Key': smsConfig.apiKey,
      'User-Agent': 'API-NOTIFICAR/1.0'
    },
    url: smsConfig.apiUrl,
    body: request
  };

  // Método 2: Query parameter
  const method2 = {
    name: 'X-Hablame-Key en Query Parameter',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'API-NOTIFICAR/1.0'
    },
    url: `${smsConfig.apiUrl}?X-Hablame-Key=${encodeURIComponent(smsConfig.apiKey)}`,
    body: request
  };

  // Método 3: En JSON body
  const method3 = {
    name: 'X-Hablame-Key en JSON Body',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'API-NOTIFICAR/1.0'
    },
    url: smsConfig.apiUrl,
    body: {
      ...request,
      'X-Hablame-Key': smsConfig.apiKey
    }
  };

  const methods = [method1, method2, method3];

  for (let i = 0; i < methods.length; i++) {
    const method = methods[i];
    console.log(`� Probando método ${i + 1}: ${method.name}`);
    
    try {
      const response: AxiosResponse = await axios.post(
        method.url,
        method.body,
        {
          headers: method.headers,
          timeout: 30000,
          validateStatus: (status) => status < 500
        }
      );

      console.log(`📊 Método ${i + 1} - Status: ${response.status}`);
      console.log(`� Respuesta:`, JSON.stringify(response.data, null, 2));
      
      if (response.status === 200) {
        console.log(`🎉 ¡MÉTODO EXITOSO! ${method.name}`);
        return response.data;
      } else if (response.status === 401) {
        console.log(`🔐 Método ${i + 1} - Error de autenticación:`, response.data?.statusMessage);
      } else {
        console.log(`⚠️ Método ${i + 1} - Status ${response.status}:`, response.data?.statusMessage);
      }

    } catch (error: any) {
      if (error.response) {
        console.log(`❌ Método ${i + 1} - Error ${error.response.status}:`, error.response.data?.statusMessage);
      } else {
        console.log(`❌ Método ${i + 1} - Error de red:`, error.message);
      }
    }
  }

  throw new Error('Todos los métodos de autenticación fallaron. Verifica tu X-Hablame-Key en el portal.');
}

export async function sendSMSHablame(request: SMSRequest): Promise<SMSResponse> {
  try {
    console.log('📤 Enviando SMS via Háblame v5...');
    console.log('📋 Request:', JSON.stringify(request, null, 2));
    console.log('🔑 Usando API Key:', smsConfig.apiKey.substring(0, 10) + '...');

    const result = await testAllAuthMethods(request);
    
    console.log('✅ SMS enviado exitosamente!');
    console.log('📊 Detalles:', {
      status: result.statusCode,
      statusMessage: result.statusMessage,
      messagesSent: result.payLoad?.smsQty || 0,
      responseTime: result.responseTime
    });

    return result;

  } catch (error: any) {
    console.error('❌ Error enviando SMS:', error.message);
    
    // Crear respuesta de error consistente
    const errorResponse: SMSResponse = {
      payLoad: {
        accountId: 0,
        billingAccount: 0,
        campaignId: null,
        campaignName: null,
        certificate: request.certificate || false,
        deliveryReceiptUrl: '',
        flash: request.flash || false,
        from: request.from,
        ip: '',
        messages: request.messages.map(msg => ({
          areaId: 0,
          areaName: '',
          costCenter: msg.costCenter || 0,
          countryId: null,
          encoding: 'gsm',
          id: 'error',
          partsQty: 1,
          price: 0,
          reference01: null,
          reference02: null,
          reference03: null,
          statusId: 500,
          text: msg.text,
          textLength: msg.text.length,
          to: msg.to
        })),
        priority: request.priority || false,
        sendDate: new Date().toISOString(),
        shortenUrls: false,
        smsQty: 0
      },
      responseTime: 0,
      statusCode: 500,
      statusMessage: error.message,
      timeStamp: new Date().toISOString()
    };
    
    return errorResponse;
  }
}

// Funciones de compatibilidad
export async function sendLegacySMS(legacyRequest: LegacySMSRequest): Promise<SMSResponse> {
  const modernRequest: SMSRequest = {
    priority: legacyRequest.isPriority ?? true,
    certificate: true,
    flash: legacyRequest.isFlash ?? false,
    from: smsConfig.defaultFrom,
    messages: [{
      to: legacyRequest.toNumber,
      text: legacyRequest.content,
      costCenter: 123
    }]
  };
  
  return await sendSMSHablame(modernRequest);
}

// Interfaces y clase de compatibilidad
export interface ISMSHablame {
  toNumber: string;
  content: string;
  isPriority: boolean;
  isFlash: boolean;
}

export class HablameService {
  async sendSms(smsParams: ISMSHablame): Promise<{success: boolean; message: string; data?: any}> {
    try {
      const result = await sendLegacySMS(smsParams);
      
      return {
        success: result.statusCode === 200,
        message: result.statusMessage,
        data: result
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }
}

// Función para test de autenticación
export async function testHablameAuth(): Promise<void> {
  console.log('🧪 Probando autenticación X-Hablame-Key...');
  
  const testRequest: SMSRequest = {
    priority: false,
    certificate: true,
    flash: false,
    from: smsConfig.defaultFrom,
    messages: [{
      to: '573001234567',
      text: 'Test de autenticación X-Hablame-Key',
      costCenter: 123
    }]
  };
  
  try {
    const result = await sendSMSHablame(testRequest);
    console.log('🧪 Resultado:', {
      success: result.statusCode === 200,
      status: result.statusCode,
      message: result.statusMessage
    });
  } catch (error: any) {
    console.log('🧪 Error:', error.message);
  }
}
