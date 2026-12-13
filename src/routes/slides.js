const express = require("express");

const Slide = require("../models/slide.model.js");
const router = express.Router();

const authAdminMiddleware = require("../middleware/authAdmin.js");
const logger = require("../utils/logger.js");

router.get("/", async (_req, res) => {
  try {
    const slides = await Slide.find({});
    if (!slides?.length) return res.status(204).send();
    res.status(200).json(slides);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /slides: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const slide = await Slide.findById(req.params.id);
    if (!slide?.id) {
      logger.error({
        type: "error",
        message: "No slide was found with given ID",
      });
      return res.status(400).json({
        message: "No slide was found with given ID",
      });
    }
    res.status(200).json(slide);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /slides/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.post("/", authAdminMiddleware, async (req, res) => {
  try {
    const slide = await Slide.create(req.body);
    if (!slide?.id) {
      logger.error({
        type: "error",
        message: "Slide couldn't be created",
      });
      return res.status(400).json({
        message: "Slide couldn't be created, verify current body",
      });
    }
    res.status(200).json(slide);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error POST /slides: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.put("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const slide = await Slide.findByIdAndUpdate(id, req.body);
    if (!slide?.id) {
      logger.error({ type: "error", message: "Slide not found" });
      return res.status(404).json({ message: "Slide not found" });
    }
    const updatedSlide = await Slide.findById(id);
    res.status(200).json(updatedSlide);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error PUT /slides/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.delete("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const deletedSlide = await Slide.findByIdAndDelete(req.params.id);
    if (!deletedSlide?.id) {
      logger.error({
        type: "error",
        message: "No slide was found with given ID",
      });
      return res.status(404).json({ message: "Slide doesn't exist" });
    }
    res.status(200).json({ message: "Slide deleted successfully" });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error DELETE /slides/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

module.exports = router;
