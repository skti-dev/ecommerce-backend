const express = require("express");
const logger = require("../utils/logger");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const response = await fetch(
      "https://sandbox.melhorenvio.com.br/api/v2/me/shipment/calculate",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.MELHORENVIO_SECRET}`,
          "User-Agent": `E-Commerce Test (${process.env.MELHORENVIO_CONTACT_EMAIL})`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(req.body),
      }
    );

    const data = await response.json();
    if (data.error) {
      logger.error({ type: "error", message: data.error });
      return res.status(400).json(data);
    }
    res.status(200).json(data);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error POST /freight: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

module.exports = router;
