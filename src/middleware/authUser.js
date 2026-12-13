const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { secret } = require("../utils/constants");
const logger = require("../utils/logger");

const authUserMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");
    if (!token) throw new Error("Missing auth token");

    const decoded = jwt.verify(token, secret);
    const user = await User.findOne({ _id: decoded.userId });

    if (!user) throw new Error("Missing user");

    req.user = user;
    next();
  } catch (error) {
    logger.error({ type: "error", message: error.message || error });
    console.error("Error in authUserMiddleware: ", error);
    res.status(401).send({ error: `${error.message || error} - Unauthorized` });
  }
};

module.exports = authUserMiddleware;
