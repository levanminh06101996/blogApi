const response = require("@/utils/response");
const { User, Post, Topic } = require("@/models");
const jwtService = require("@/services/jwt.service");

async function checkAuth(req, res, next) {
  try {
    const token = req.headers?.authorization?.replace("Bearer ", "");
    if (!token) {
      return response.error(res, 401, "Token không được cung cấp");
    }

    const payload = jwtService.verifyAccessToken(token);

    const user = await User.findOne({
      // attributes: ["id", "email", "created_at"],
      where: { id: payload.userId },
      include: [
        {
          model: Post,
          as: "post",
          include: [
            {
              model: User,
              as: "user",
            },
            {
              model: Topic,
              as: "topics",
            },
          ],
        },
      ],
    });

    if (!user) {
      return response.error(res, 401, "User không tồn tại");
    }

    req.user = user;
    next();
  } catch (error) {
    return response.error(res, 401, "Token không hợp lệ");
  }
}

module.exports = checkAuth;
