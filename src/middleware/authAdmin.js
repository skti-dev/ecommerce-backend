const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { secret } = require("../utils/constants");
const logger = require("../utils/logger");

const authAdminMiddleware = async (req, res, next) => {
  try {
    const token = req
      .header("Cookie")
      ?.split(";")
      .find((cookie) => cookie.trim().startsWith("token="))
      ?.split("=")[1];
    if (!token) throw new Error("Missing auth token");

    // console.log({ token });

    const decoded = jwt.verify(token, secret);
    const user = await User.findOne({ _id: decoded.userId });

    if (!user) throw new Error("Missing user");

    req.user = user;
    next();
  } catch (error) {
    logger.error({ type: "error", message: error.message || error });
    console.error("Error in authAdminMiddleware: ", error);
    res.status(401).send({ error: `${error.message || error} - Unauthorized` });
  }
};

module.exports = authAdminMiddleware;
