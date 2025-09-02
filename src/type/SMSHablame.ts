export class SMSHablame {
  private _toNumber: string;
  private _sms: string;
  private _flash: boolean;
//  private _isPriority: boolean;
  private _request_dlvr_rcpt: string;

  constructor(
    toNumber: string,
    sms: string,
  //  isPriority: boolean,
    flash: boolean,
    request_dlvr_rcpt: string
  ) {
    this._toNumber = toNumber;
    this._sms = sms;
    this._flash = flash;
   // this._isPriority = isPriority;
    this._request_dlvr_rcpt = request_dlvr_rcpt;
  }

  public postMessage(): string {
    let messageString: string;
    messageString = process.env.SMS_ACCOUNT;
    messageString = `${messageString}&toNumber=${this._toNumber}`;
    messageString = `${messageString}&sms=${this._sms}`;
    messageString = `${messageString}&flash=${this._flash ? 1 : 0}`;
  //  messageString = `${messageString}&isPriority=${this._isPriority ? 1 : 1}`;
    if (this._request_dlvr_rcpt !== "") {
      messageString = `${messageString}&request_dlvr_rcpt=${this._request_dlvr_rcpt}`;
    }
    return messageString;
  }
}
