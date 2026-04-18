const { v4: uuidv4 } = require("uuid");
const NotificationRepository = require("../repositories/NotificationRepository");
const EmailService = require("./email/EmailService");

class NotificationService {
  constructor() {
    this.repo = new NotificationRepository();
    this.emailService = new EmailService();
  }

  escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  async create(type, message, ticketId) {
    const notification = {
      id: uuidv4(),
      type,
      message,
      status: "pending",
      ticketId
    };

    if (type === "email") {
      const recipient = process.env.NOTIFICATION_EMAIL_TO
        || process.env.EMAIL_TO
        || process.env.EMAIL_USER
        || process.env.MAILER_EMAIL;

      const wasSent = await this.emailService.sendEmail({
        to: recipient,
        subject: "Notificación de ticket",
        htmlBody: `<p>${this.escapeHtml(message)}</p>`
      });

      notification.status = wasSent ? "sent" : "error";
      if (!wasSent) {
        notification.errorMessage = this.emailService.getLastError();
      }
    }

    return this.repo.save(notification);
  }

  list() {
    return this.repo.findAll();
  }

  listByTicketId(ticketId) {
    return this.repo.findAll().filter(notification => notification.ticketId === ticketId);
  }
}
module.exports = NotificationService;
