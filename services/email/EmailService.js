const nodemailer = require("nodemailer");
const dotenv = require("dotenv");

dotenv.config({ quiet: true });

class EmailService {
  constructor() {
    this.service = (process.env.EMAIL_SERVICE || process.env.MAILER_SERVICE || "").trim().toLowerCase();
    this.host = (process.env.EMAIL_HOST || (this.service === "gmail" ? "smtp.gmail.com" : "")).trim();
    this.port = Number(process.env.EMAIL_PORT) || 587;
    this.secure = process.env.EMAIL_SECURE ? process.env.EMAIL_SECURE === "true" : this.port === 465;
    this.user = (process.env.EMAIL_USER || process.env.MAILER_EMAIL || "").trim();
    this.pass = (process.env.EMAIL_PASSWORD || process.env.MAILER_SECRET_KEY || "").replace(/\s+/g, "");
    this.from = (process.env.EMAIL_FROM || this.user).trim();
    this.timeout = Number(process.env.EMAIL_TIMEOUT_MS) || 10000;
    this.lastError = null;
    this.transporter = this.createTransporter();
  }

  createTransporter() {
    const auth = {
      user: this.user,
      pass: this.pass
    };
    const timeoutOptions = {
      connectionTimeout: this.timeout,
      greetingTimeout: this.timeout,
      socketTimeout: this.timeout
    };

    if (this.host) {
      return nodemailer.createTransport({
        host: this.host,
        port: this.port,
        secure: this.secure,
        auth,
        ...timeoutOptions
      });
    }

    return nodemailer.createTransport({
      service: this.service,
      auth,
      ...timeoutOptions
    });
  }

  hasValidConfig() {
    return Boolean(this.user && this.pass && this.from && (this.service || this.host));
  }

  async sendEmail({ to, subject, htmlBody }) {
    try {
      this.lastError = null;

      if (!this.hasValidConfig() || !to || !subject || !htmlBody) {
        this.lastError = "Configuración de correo incompleta";
        console.error(this.lastError);
        return false;
      }

      const info = await this.transporter.sendMail({
        from: this.from,
        to,
        subject,
        html: htmlBody
      });

      return info.accepted.length > 0;
    } catch (error) {
      this.lastError = `${error.code || "ERROR"}: ${error.message}`;
      console.error("Error enviando correo:", this.lastError);
      return false;
    }
  }

  getLastError() {
    return this.lastError;
  }
}

module.exports = EmailService;
