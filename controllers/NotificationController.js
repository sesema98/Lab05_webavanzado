const NotificationService = require("../services/NotificationService");
const service = new NotificationService();

exports.list = async (req, res, next) => {
  try {
    return res.status(200).json(service.list());
  } catch (error) {
    return next(error);
  }
};
