const express = require("express");
const _pix = require("faz-um-pix");
const router = express.Router();

const logger = require("../utils/logger.js");

router.post("/", async (req, res) => {
  try {
    if (!req.body.amount) {
      logger.error({ type: "error", message: "Amount is required" });
      return res.status(400).json({
        message: "Amount is required",
      });
    }

    const key = process.env.PIX_KEY;
    const name = process.env.PIX_NAME;
    const city = process.env.PIX_CITY;
    const amount = req.body.amount;
    const transactionId = "order-web"; // futuramente mudar para req.body.orderId ou coisa parecida

    try {
      const code = await _pix.Pix(key, name, city, amount, transactionId);
      const qrCode = await _pix.Pix(
        key,
        name,
        city,
        amount,
        transactionId,
        true
      );

      res.status(200).json({
        code,
        qrCode,
      });
    } catch (err) {
      console.error("Error post /pix: ", err);
      logger.error({ type: "error", message: err.message || err });
      res.status(500).json({
        message: err.message || err,
      });
    }
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error post /pix: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

module.exports = router;
