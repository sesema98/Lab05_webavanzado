const TicketService = require("../services/TicketService");
const service = new TicketService();

exports.create = async (req, res, next) => {
  try {
    const { title, description, priority } = req.body || {};

    if (!title || !description) {
      return res.status(400).json({
        error: "title y description son obligatorios"
      });
    }

    const ticket = await service.createTicket({ title, description, priority });
    return res.status(201).json(ticket);
  } catch (error) {
    return next(error);
  }
};

exports.list = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    if (page === undefined && limit === undefined) {
      return res.status(200).json(service.list());
    }

    const parsedPage = Number(page || 1);
    const parsedLimit = Number(limit || 5);

    if (
      !Number.isInteger(parsedPage)
      || !Number.isInteger(parsedLimit)
      || parsedPage < 1
      || parsedLimit < 1
    ) {
      return res.status(400).json({
        error: "page y limit deben ser números enteros mayores a 0"
      });
    }

    return res.status(200).json(service.list({
      page: parsedPage,
      limit: parsedLimit
    }));
  } catch (error) {
    return next(error);
  }
};

exports.assign = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { user } = req.body || {};

    if (!user) {
      return res.status(400).json({ error: "user es obligatorio" });
    }

    const ticket = await service.assignTicket(id, user);
    if (!ticket) return res.status(404).json({ error: "Ticket no encontrado" });
    return res.status(200).json(ticket);
  } catch (error) {
    return next(error);
  }
};

exports.changeStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!status) {
      return res.status(400).json({ error: "status es obligatorio" });
    }

    const ticket = await service.changeStatus(id, status);
    if (!ticket) return res.status(404).json({ error: "Ticket no encontrado" });
    return res.status(200).json(ticket);
  } catch (error) {
    return next(error);
  }
};

exports.listNotifications = async (req, res, next) => {
  try {
    const notifications = service.listNotifications(req.params.id);

    if (!notifications) {
      return res.status(404).json({ error: "Ticket no encontrado" });
    }

    return res.status(200).json(notifications);
  } catch (error) {
    return next(error);
  }
};

exports.delete = async (req, res, next) => {
  try {
    service.deleteTicket(req.params.id);
    return res.status(200).json({ message: "Ticket eliminado correctamente" });
  } catch (error) {
    error.statusCode = 404;
    return next(error);
  }
};
