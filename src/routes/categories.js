const express = require("express");

const Category = require("../models/category.model.js");
const Product = require("../models/product.model.js");
const router = express.Router();

const authAdminMiddleware = require("../middleware/authAdmin.js");
const logger = require("../utils/logger.js");

router.get("/", async (_req, res) => {
  try {
    const categories = await Category.find({});
    if (!categories?.length) return res.status(204).send();
    res.status(200).json(categories);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /categories: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category?.id) {
      logger.error({
        type: "error",
        message: "No category was found with given ID",
      });
      return res.status(400).json({
        message: "No category was found with given ID",
      });
    }
    res.status(200).json(category);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /categories/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/category/:name", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const page = parseInt(req.query.page) || 1;

    const validOrders = [
      "price_asc",
      "price_desc",
      "rating_desc",
      "discount_desc",
    ];
    const order = validOrders.includes(req.query.order)
      ? req.query.order
      : "price_asc";

    const category = await Category.findOne({
      query_label: req.params.name,
    });

    if (!category?.id) {
      logger.error({
        type: "error",
        message: "No category was found with given name",
      });
      return res.status(400).json({
        message: "No category was found with given name",
      });
    }

    const totalProducts = await Product.countDocuments({
      product_category: category.id,
    });

    const totalPages = Math.ceil(totalProducts / limit);

    if (!totalPages)
      return res.status(200).json({
        category,
        products: [],
        page,
        limit,
        totalPages,
        order,
      });

    if (page > totalPages) {
      logger.error({ type: "error", message: "Page out of range" });
      return res.status(400).json({
        message: "Page out of range",
      });
    }

    const sortOptions = {};
    if (order.includes("price")) {
      sortOptions["discountedPrice"] = order === "price_asc" ? 1 : -1;
    } else if (order === "discount_desc") {
      sortOptions["discount_percentage"] = -1;
    } else {
      sortOptions["rating"] = -1;
    }

    const products = await Product.aggregate([
      {
        $match: {
          product_category: category.id,
        },
      },
      {
        $addFields: {
          discountedPrice: {
            $subtract: [
              "$price",
              {
                $multiply: [
                  "$price",
                  { $divide: ["$discount_percentage", 100] },
                ],
              },
            ],
          },
        },
      },
      {
        $sort: sortOptions,
      },
      {
        $skip: (page - 1) * limit,
      },
      {
        $limit: limit,
      },
    ]);

    res.status(200).json({
      category,
      products,
      page,
      limit,
      totalPages,
      order,
    });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /categories/category/:name: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.post("/", authAdminMiddleware, async (req, res) => {
  try {
    const category = await Category.create(req.body);
    if (!category?.id)
      return res.status(400).json({
        message: "Category couldn't be created, verify current body",
      });
    res.status(200).json(category);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error POST /categories: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.put("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findByIdAndUpdate(id, req.body);
    if (!category?.id) {
      logger.error({ type: "error", message: "Category not found" });
      return res.status(404).json({ message: "Category not found" });
    }
    const updatedCategory = await Category.findById(id);
    res.status(200).json(updatedCategory);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error PUT /categories/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.delete("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const deletedCategory = await Category.findByIdAndDelete(req.params.id);
    if (!deletedCategory?.id) {
      logger.error({ type: "error", message: "Category doesn't exist" });
      return res.status(404).json({ message: "Category doesn't exist" });
    }
    res.status(200).json({ message: "Category deleted successfully" });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error DELETE /categories/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

module.exports = router;
