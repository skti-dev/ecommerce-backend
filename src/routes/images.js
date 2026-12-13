const express = require("express");
const formidable = require("formidable");
const fetch = require("node-fetch");
const FormData = require("form-data");
const fs = require("fs");
const router = express.Router();
const { galleryEndpoint } = require("../utils/constants");
const authAdminMiddleware = require("../middleware/authAdmin");
const logger = require("../utils/logger");

router.get("/", authAdminMiddleware, async (req, res) => {
  try {
    const token = req
      .header("Cookie")
      ?.split(";")
      .find((cookie) => cookie.trim().startsWith("token="))
      ?.split("=")[1];

    const response = await fetch(`${galleryEndpoint}/list.php`, {
      method: "GET",
      headers: {
        Cookie: `token=${token}`,
      },
    });

    const data = await response.json();
    if (data.error) {
      logger.error({ type: "error", message: data.error });
      return res.status(400).json(data);
    }

    res.status(200).json(data);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /images: ", err);
    res.status(500).json({
      message: err.message || err,
      error: err.message || err,
    });
  }
});

router.post("/upload", authAdminMiddleware, async (req, res) => {
  const form = new formidable.IncomingForm();

  form.parse(req, async (err, fields, files) => {
    files = files.file || files;

    if (files.length) files = files[0];

    if (err) {
      return res.status(400).json({
        error: "Error parsing the files",
      });
    }

    if (!Object.keys(files).length) {
      return res.status(400).json({
        error: "No file provided",
      });
    }

    const allowedExtensions = [
      "jpg",
      "jpeg",
      "png",
      "gif",
      "webp",
      "svg",
      "ico",
    ];
    const fileExtension = files.originalFilename.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      return res.status(400).json({
        error: `Invalid file type. Allowed: ${allowedExtensions.join(
          ", "
        )}. Received: ${fileExtension}`,
      });
    }

    const token = req
      .header("Cookie")
      ?.split(";")
      .find((cookie) => cookie.trim().startsWith("token="))
      ?.split("=")[1];

    const formData = new FormData();
    formData.append(
      "image",
      fs.createReadStream(files.filepath),
      files.originalFilename
    );

    try {
      const response = await fetch(`${galleryEndpoint}/upload.php`, {
        method: "POST",
        headers: {
          Cookie: `token=${token}`,
        },
        body: formData,
      });

      if (!response)
        return res.status(500).json({ error: "Error uploading image" });

      const data = await response.json();
      if (data.error) {
        return res.status(400).json(data);
      }

      res.status(200).json(data);
    } catch (err) {
      logger.error({ type: "error", message: err.message || err });
      console.error("Error POST /images/upload: ", err);
      res.status(500).json({
        message: err.message || err,
        error: err.message || err,
      });
    }
  });
});

router.delete("/delete/:id", authAdminMiddleware, async (req, res) => {
  try {
    const token = req
      .header("Cookie")
      ?.split(";")
      .find((cookie) => cookie.trim().startsWith("token="))
      ?.split("=")[1];

    const response = await fetch(
      `${galleryEndpoint}/delete.php/${req.params.id}`,
      {
        method: "DELETE",
        headers: {
          Cookie: `token=${token}`,
        },
      }
    );

    const data = await response.json();
    if (data.error) {
      return res.status(400).json(data);
    }

    res.status(200).json(data);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error DELETE /images/delete/:id: ", err);
    res.status(500).json({
      message: err.message || err,
      error: err.message || err,
    });
  }
});

module.exports = router;
