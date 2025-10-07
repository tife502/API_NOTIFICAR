#!/usr/bin/env node

const axios = require('axios');
require('dotenv').config();

const API_URL = 'https://www.hablame.co/api/sms/v5/send';
const ACCOUNT_ID = process.env.SMS_ACCOUNT_ID;
const API_KEY = process.env.SMS_API_KEY;
const TOKEN = process.env.SMS_TOKEN;

const testRequest = {
    priority: true,
    certificate: true,
    from: "Finova",
    messages: [{
        to: "573007445783",
        text: "Test de autenticación"
    }]
};

const authMethods = [{
        name: '1. Authorization Bearer Token',
        headers: {
            'Authorization': `Bearer ${TOKEN}`
        }
    },
    {
        name: '2. X-API-Key Header',
        headers: {
            'X-API-Key': API_KEY,
            'X-Account-ID': ACCOUNT_ID
        }
    },
    {
        name: '3. Custom Headers (Account, ApiKey, Token)',
        headers: {
            'Account': ACCOUNT_ID,
            'ApiKey': API_KEY,
            'Token': TOKEN
        }
    },
    {
        name: '4. Lowercase Headers',
        headers: {
            'account': ACCOUNT_ID,
            'apikey': API_KEY,
            'token': TOKEN
        }
    },
    {
        name: '5. Mixed Case Headers',
        headers: {
            'account-id': ACCOUNT_ID,
            'api-key': API_KEY,
            'token': TOKEN
        }
    },
    {
        name: '6. Simple API Key',
        headers: {
            'api-key': API_KEY
        }
    }
];

async function testAllMethods() {
    console.log('🧪 Probando métodos de autenticación para Háblame API v5...\n');

    for (const method of authMethods) {
        try {
            console.log(`🔍 ${method.name}`);

            const config = {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'User-Agent': 'API-NOTIFICAR-TEST/1.0',
                    ...method.headers
                },
                timeout: 15000
            };

            const response = await axios.post(API_URL, testRequest, config);

            console.log(`✅ ¡ÉXITO! Status: ${response.status}`);
            console.log(`📄 Respuesta:`, JSON.stringify(response.data, null, 2));
            console.log(`🎉 Método correcto encontrado: ${method.name}\n`);
            break;

        } catch (error) {
            if (error.response) {
                console.log(`❌ Status: ${error.response.status}`);
                console.log(`📄 Error:`, error.response.data ? error.response.data.statusMessage || 'Sin mensaje' : 'Sin mensaje');
            } else {
                console.log(`❌ Error de red:`, error.message);
            }
        }
        console.log('');
    }

    console.log('\n📋 Prueba completada. Si no se encontró un método exitoso,');
    console.log('   verifica las credenciales o consulta la documentación oficial.');
}

// Ejecutar la prueba
testAllMethods().catch(console.error);