const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");
const loginMiddleware = require("../middleware/login.js");
const authAdminMiddleware = require("../middleware/authAdmin.js");

const { secret } = require("../utils/constants");
const logger = require("../utils/logger.js");

const router = express.Router();

router.post("/auth", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(200).send({ message: "Invalid login" });

  const token = jwt.sign({ userId: user._id }, secret, { expiresIn: "4h" });
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // Apenas em produção
    maxAge: 4 * 60 * 60 * 1000, // 4h
    sameSite: "lax", // verificar quando for colocar em produção
  });

  res.send({ user });
});

router.get("/logout", authAdminMiddleware, (req, res) => {
  res.clearCookie("token");
  res.send({ message: "Logged out" });
});

router.get("/active-session", authAdminMiddleware, (req, res) => {
  res.send({ user: req.user });
});

/* The route below is not implemented on the frontend: it requires an admin token. */
router.post("/register", loginMiddleware, async (req, res) => {
  const { email, password } = req.body;

  if (!email) return res.status(400).send({ message: "E-mail is required" });
  if (!password)
    return res.status(400).send({ message: "Password is required" });

  const hashedPassword = await bcrypt.hash(password, 8);
  const user = new User({ email, password: hashedPassword });
  await user.save();

  res.status(201).send({ message: "New user successfully registered" });
});
/* The route below is not implemented on the frontend: it requires an admin token. */
router.delete("/delete", loginMiddleware, async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.body.user._id);
    if (!deletedUser?.id) {
      logger.error({ type: "error", message: "User not found" });
      return res.status(404).send({ message: "User not found" });
    }
    res.send({ message: "User successfully deleted" });
  } catch (error) {
    logger.error({ type: "error", message: error.message || error });
    console.error("Error LOGIN DELETE /: ", error);
    res.status(500).send({ error: "Internal server error" });
  }
});
/* The route below is not implemented on the frontend: it requires an admin token. */
router.put("/update", loginMiddleware, async (req, res) => {
  try {
    const { email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 8);
    const updatedUser = await User.findByIdAndUpdate(req.body.user._id, {
      email,
      password: hashedPassword,
    });

    if (!updatedUser?.id) {
      logger.error({ type: "error", message: "User not found" });
      return res.status(404).send({ message: "User not found" });
    }

    res.send({ message: "User successfully updated" });
  } catch (error) {
    logger.error({ type: "error", message: error.message || error });
    console.error("Error LOGIN PUT /: ", error);
    res.status(500).send({ error: "Internal server error" });
  }
});

module.exports = router;
