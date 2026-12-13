const express = require("express");

const Information = require("../models/information.model.js");
const router = express.Router();

const authAdminMiddleware = require("../middleware/authAdmin.js");
const logger = require("../utils/logger.js");

router.get("/", async (_req, res) => {
  try {
    const information = await Information.find({});
    if (!information?.length) return res.status(204).send();
    res.status(200).json(information);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /information: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.post("/", authAdminMiddleware, async (req, res) => {
  try {
    const information = await Information.create(req.body);
    if (!information?.id) {
      logger.error({
        type: "error",
        message: "Information couldn't be created",
      });
      return res.status(400).json({
        message: "Information couldn't be created, verify current body",
      });
    }
    res.status(200).json(information);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error POST /information: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.put("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const information = await Information.findByIdAndUpdate(id, req.body);
    if (!information?.id) {
      logger.error({ type: "error", message: "Information not found" });
      return res.status(404).json({ message: "Information not found" });
    }
    const updatedInformation = await Information.findById(id);
    res.status(200).json(updatedInformation);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error PUT /information/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

/* The route below is not implemented on the frontend: only an admin can call it. */
router.delete("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const deletedInformation = await Information.findByIdAndDelete(
      req.params.id
    );
    if (!deletedInformation?.id) {
      logger.error({
        type: "error",
        message: "Information doesn't exist",
      });
      return res.status(404).json({ message: "Information doesn't exist" });
    }
    res.status(200).json({ message: "Information deleted successfully" });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error DELETE /information/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

/* The route below is not implemented on frontend. Maybe it should, the infos need to be attached with the user, verify soon */
router.get("/:id", async (req, res) => {
  try {
    const information = await Information.findById(req.params.id);
    if (!information?.id) {
      logger.error({
        type: "error",
        message: "No information was found with given ID",
      });
      return res.status(400).json({
        message: "No information was found with given ID",
      });
    }
    res.status(200).json(information);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /information/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

module.exports = router;
