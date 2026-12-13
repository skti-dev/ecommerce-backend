const express = require("express");

const Coupon = require("../models/coupon.model.js");
const router = express.Router();

const authAdminMiddleware = require("../middleware/authAdmin.js");
const logger = require("../utils/logger.js");

router.get("/", async (_req, res) => {
  try {
    const coupons = await Coupon.find({});
    if (!coupons?.length) return res.status(204).send();
    res.status(200).json(coupons);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /coupons: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon?.id) {
      logger.error({
        type: "error",
        message: "No coupon was found with given ID",
      });
      return res.status(400).json({
        message: "No coupon was found with given ID",
      });
    }
    res.status(200).json(coupon);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /coupons/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.post("/", authAdminMiddleware, async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    if (!coupon?.id) {
      logger.error({
        type: "error",
        message: "Coupon couldn't be created",
      });
      return res.status(400).json({
        message: "Coupon couldn't be created, verify current body",
      });
    }
    res.status(200).json(coupon);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error POST /coupons: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.put("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findByIdAndUpdate(id, req.body);
    if (!coupon?.id) {
      logger.error({ type: "error", message: "Coupon not found" });
      return res.status(404).json({ message: "Coupon not found" });
    }
    const updatedUpdate = await Coupon.findById(id);
    res.status(200).json(updatedUpdate);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error PUT /coupons/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.delete("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const deletedUpdate = await Coupon.findByIdAndDelete(req.params.id);
    if (!deletedUpdate?.id) {
      logger.error({ type: "error", message: "Coupon doesn't exist" });
      return res.status(404).json({ message: "Coupon doesn't exist" });
    }
    res.status(200).json({ message: "Coupon deleted successfully" });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error DELETE /coupons/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

module.exports = router;
