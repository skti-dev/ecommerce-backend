const express = require("express");

const Update = require("../models/update.model.js");
const router = express.Router();

const authAdminMiddleware = require("../middleware/authAdmin.js");
const logger = require("../utils/logger.js");

router.get("/", async (_req, res) => {
  try {
    const updates = await Update.find({});
    if (!updates?.length) return res.status(204).send();
    res.status(200).json(updates);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /updates: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const update = await Update.findById(req.params.id);
    if (!update?.id) {
      logger.error({
        type: "error",
        message: "No update was found with given ID",
      });
      return res.status(400).json({
        message: "No update was found with given ID",
      });
    }
    res.status(200).json(update);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /updates/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.post("/", authAdminMiddleware, async (req, res) => {
  try {
    const update = await Update.create(req.body);
    if (!update?.id) {
      logger.error({
        type: "error",
        message: "Update couldn't be created",
      });
      return res.status(400).json({
        message: "Update couldn't be created, verify current body",
      });
    }
    res.status(200).json(update);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error POST /updates: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.put("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const update = await Update.findByIdAndUpdate(id, req.body);
    if (!update?.id) {
      logger.error({ type: "error", message: "Update not found" });
      return res.status(404).json({ message: "Update not found" });
    }
    const updatedUpdate = await Update.findById(id);
    res.status(200).json(updatedUpdate);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error PUT /updates/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.delete("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const deletedUpdate = await Update.findByIdAndDelete(req.params.id);
    if (!deletedUpdate?.id) {
      logger.error({
        type: "error",
        message: "No update was found with given ID",
      });
      return res.status(404).json({ message: "Update doesn't exist" });
    }
    res.status(200).json({ message: "Update deleted successfully" });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error DELETE /updates/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

module.exports = router;
