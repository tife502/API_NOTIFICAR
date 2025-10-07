export interface SMSMessage {
  to: string;
  text: string;
  reference01?: string | null;
  reference02?: string | null;
  reference03?: string | null;
  costCenter?: number;
}

export interface SMSRequest {
  priority?: boolean;
  certificate?: boolean;
  flash?: boolean;
  from: string;
  messages: SMSMessage[];
  deliveryReceiptUrl?: string;
  shortenUrls?: boolean;
  sendDate?: string; // formato: "YYYY-MM-DD HH:mm:ss"
  campaignId?: number | null;
  campaignName?: string | null;
}

export interface SMSResponseMessage {
  areaId: number;
  areaName: string;
  costCenter: number;
  countryId: number | null;
  encoding: string;
  id: string;
  partsQty: number;
  price: number;
  reference01: string | null;
  reference02: string | null;
  reference03: string | null;
  statusId: number;
  text: string;
  textLength: number;
  to: string;
}

export interface SMSResponsePayload {
  accountId: number;
  billingAccount: number;
  campaignId: number | null;
  campaignName: string | null;
  certificate: boolean;
  deliveryReceiptUrl: string;
  flash: boolean;
  from: string;
  ip: string;
  messages: SMSResponseMessage[];
  priority: boolean;
  sendDate: string;
  shortenUrls: boolean;
  smsQty: number;
}

export interface SMSResponse {
  payLoad: SMSResponsePayload;
  responseTime: number;
  statusCode: number;
  statusMessage: string;
  timeStamp: string;
}

// Tipos para compatibilidad con la API anterior
export interface LegacySMSRequest {
  toNumber: string;
  content: string;
  isFlash?: boolean;
  isPriority?: boolean;
}

// Clase original para compatibilidad con v2.1
export class SMSHablameV21 {
  private _toNumber: string;
  private _sms: string;
  private _flash: boolean;
  private _request_dlvr_rcpt: string;

  constructor(
    toNumber: string,
    sms: string,
    flash: boolean,
    request_dlvr_rcpt: string
  ) {
    this._toNumber = toNumber;
    this._sms = sms;
    this._flash = flash;
    this._request_dlvr_rcpt = request_dlvr_rcpt;
  }

  public postMessage(): any {
    // Para v2.1: devolver query string como antes
    if (process.env.SMS_API?.includes('v2.1')) {
      let messageString: string = process.env.SMS_ACCOUNT || '';
      messageString = `${messageString}&toNumber=${this._toNumber}`;
      messageString = `${messageString}&sms=${encodeURIComponent(this._sms)}`;
      messageString = `${messageString}&flash=${this._flash ? 1 : 0}`;
      if (this._request_dlvr_rcpt !== "") {
        messageString = `${messageString}&request_dlvr_rcpt=${this._request_dlvr_rcpt}`;
      }
      return messageString;
    }
    
    // Para v5: devolver objeto JSON
    return {
      toNumber: this._toNumber,
      sms: this._sms,
      flash: this._flash,
      sc: this._request_dlvr_rcpt
    };
  }

  // Método para convertir a formato v5
  public toV5Request(): SMSRequest {
    return {
      priority: false, // Default para compatibilidad
      certificate: true,
      flash: this._flash,
      from: process.env.SMS_FROM || 'SMS',
      messages: [{
        to: this._toNumber,
        text: this._sms,
        costCenter: 123
      }],
      deliveryReceiptUrl: this._request_dlvr_rcpt || undefined
    };
  }
}

// Clase actual para v5 (mantener como está)
export class SMSHablame {
  private apiUrl: string;
  private accountId: string;
  private apiKey: string;
  private token: string;
  private defaultFrom: string;

  constructor(
    apiUrl: string, 
    accountId: string, 
    apiKey: string, 
    token: string,
    defaultFrom: string = 'SMS'
  ) {
    this.apiUrl = apiUrl;
    this.accountId = accountId;
    this.apiKey = apiKey;
    this.token = token;
    this.defaultFrom = defaultFrom;
  }

  // Método para la nueva API v5
  async sendSMS(request: SMSRequest): Promise<SMSResponse> {
    // Implementación en el servicio
    throw new Error('Método debe ser implementado en el servicio');
  }

  // Método para mantener compatibilidad con requests anteriores
  convertLegacyRequest(legacyRequest: LegacySMSRequest): SMSRequest {
    return {
      priority: legacyRequest.isPriority ?? true,
      certificate: true,
      flash: legacyRequest.isFlash ?? false,
      from: this.defaultFrom,
      messages: [{
        to: legacyRequest.toNumber,
        text: legacyRequest.content
      }]
    };
  }

  // Método para crear desde formato legacy
  static fromLegacy(
    toNumber: string,
    sms: string,
    flash: boolean = false,
    request_dlvr_rcpt: string = ""
  ): SMSHablame {
    const instance = new SMSHablame(
      process.env.SMS_API || '',
      process.env.SMS_ACCOUNT_ID || '',
      process.env.SMS_API_KEY || '',
      process.env.SMS_TOKEN || '',
      process.env.SMS_FROM || 'SMS'
    );
    return instance;
  }
}

