const express = require("express");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const Client = require("../models/client.model");
const { secretUser } = require("../utils/constants");
const logger = require("../utils/logger");

const router = express.Router();

router.post("/anonymous-create", async (req, res) => {
  try {
    const machineId = uuidv4();
    const user = new Client({ machineId, anonymous: true });
    await user.save();

    const token = jwt.sign({ userId: user._id }, secretUser, {
      expiresIn: "4h",
    });

    res.status(200).json({ token, machineId });
  } catch (error) {
    logger.error({ type: "error", message: error.message || error });
    console.error("Error in anonymous-create: ", error);
    res.status(500).json({ message: error.message || error });
  }
});

router.post("/anonymous-login", async (req, res) => {
  try {
    const { machineId } = req.body;
    if (!machineId) throw new Error("Missing machineId");

    const user = await Client.findOne({
      machineId,
      anonymous: true,
    });

    if (!user) throw new Error("User not found");

    const token = jwt.sign({ userId: user._id }, secretUser, {
      expiresIn: "4h",
    });

    res.status(200).json({ token });
  } catch (error) {
    logger.error({ type: "error", message: error.message || error });
    console.error("Error in anonymous-login: ", error);
    res.status(500).json({ message: error.message || error });
  }
});

module.exports = router;
