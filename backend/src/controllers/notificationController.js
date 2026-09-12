const asyncHandler = require("../utils/asyncHandler");
const sendSuccess = require("../utils/sendSuccess");
const ApiError = require("../utils/ApiError");
const { Notification } = require("../models");

const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.findAll({
    where: { userId: req.user.id },
    order: [["createdAt", "DESC"]],
  });
  return sendSuccess(res, { message: "Notifications", data: notifications });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findByPk(req.params.id);
  if (!notification) throw ApiError.notFound("Notification not found");
  if (notification.userId !== req.user.id) throw ApiError.forbidden("You can only update your own notifications");

  notification.isRead = true;
  await notification.save();

  return sendSuccess(res, { message: "Notification marked as read", data: notification });
});

module.exports = { listNotifications, markAsRead };
