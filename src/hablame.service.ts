import { SMSHablame } from "./type/SMSHablame";
import axios from "axios";
require("dotenv").config();

export interface ISMSHablame {
  toNumber: string;
  content: string;
  isPriority: boolean;
  isFlash: boolean;
}

  console.log("salio un mensaje");
  
export class HablameService {
  async sendSms(smsParams: ISMSHablame) {
    console.log("Enviando SMS con los siguientes parámetros:", smsParams);
    const message: SMSHablame = new SMSHablame(
      smsParams.toNumber,
      smsParams.content,
    //  smsParams.isPriority,
      smsParams.isFlash,
      ""
    );
    try {
      const postMessage = message.postMessage();
      // Realizar la solicitud POST utilizando las variables de entorno
      const response = await axios.post(process.env.SMS_API, postMessage);
      console.log("Respuesta del servidor:", response.data);
    } catch (error) {
      console.error("Error:", error);
      console.log("SMS_API:", process.env.SMS_API);
      return { message: "Falló" };
    }
    return { message: "Ok" };
  }
}
