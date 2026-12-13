const express = require("express");

const Product = require("../models/product.model.js");
const Order = require("../models/order.model.js");
const router = express.Router();

const authAdminMiddleware = require("../middleware/authAdmin.js");
const logger = require("../utils/logger.js");

router.get("/", async (_req, res) => {
  try {
    const products = await Product.find({});
    if (!products?.length) return res.status(204).send();
    res.status(200).json(products);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /products: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/paginate", async (req, res) => {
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

    const totalProducts = await Product.countDocuments({});
    const totalPages = Math.ceil(totalProducts / limit);

    if (!totalPages)
      return res.status(200).json({
        data: [],
        order,
        page,
        limit,
        totalPages,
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
      data: products,
      order,
      page,
      limit,
      totalPages,
    });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /products/paginated: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product?.id) {
      logger.error({
        type: "error",
        message: "No product was found with given ID",
      });
      return res.status(400).json({
        message: "No product was found with given ID",
      });
    }
    res.status(200).json(product);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /products/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/product/:name", async (req, res) => {
  try {
    const product = await Product.findOne({
      product_query_name: req.params.name,
    });
    if (!product?.id) {
      logger.error({
        type: "error",
        message: "No product was found with given name",
      });
      return res.status(400).json({
        message: "No product was found with given name",
      });
    }
    res.status(200).json(product);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /products/product/:name: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/query/search", async (req, res) => {
  try {
    const search = req.query.search || "";

    const products = await Product.find({
      $or: [
        { product_name: { $regex: search, $options: "i" } },
        { product_query_name: { $regex: search, $options: "i" } },
      ],
    });

    res.status(200).json({
      data: products,
    });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /products/product/query/:search: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.post("/", authAdminMiddleware, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    if (!product?.id) {
      logger.error({
        type: "error",
        message: "Product couldn't be created, verify current body",
      });
      return res.status(400).json({
        message: "Product couldn't be created, verify current body",
      });
    }
    res.status(200).json(product);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error POST /products: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.put("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndUpdate(id, req.body);
    if (!product?.id) {
      logger.error({ type: "error", message: "Product not found" });
      return res.status(404).json({ message: "Product not found" });
    }
    const updatedProduct = await Product.findById(id);
    res.status(200).json(updatedProduct);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error PUT /products/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.put("/rate/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, orderNumber } = req.body;

    if (!orderNumber) {
      logger.error({ type: "error", message: "Order number is required" });
      return res.status(400).json({ message: "Order number is required" });
    }

    if (!rating || rating < 0 || rating > 5) {
      logger.error({
        type: "error",
        message: "Rating must be between 0 and 5",
      });
      return res
        .status(400)
        .json({ message: "Rating must be between 0 and 5" });
    }

    const order = await Order.findOne({ orderNumber });
    if (!order?._id) {
      logger.error({ type: "error", message: "Order not found" });
      return res.status(400).json({ message: "Order not found" });
    }

    const { cart } = order;
    const cartProduct = cart.find((product) => product.id === id);
    if (!cartProduct) {
      logger.error({ type: "error", message: "Product not found in order" });
      return res.status(400).json({ message: "Product not found in order" });
    }

    const isUpdate = cartProduct.rating > 0;

    const updatedCart = cart.map((product) => {
      if (product.id === id) {
        return {
          ...product,
          rating,
        };
      }
      return product;
    });

    await Order.findOneAndUpdate(
      { orderNumber },
      {
        cart: updatedCart,
      }
    );

    const product = await Product.findById(id);
    if (!product?.id) {
      logger.error({ type: "error", message: "Product not found" });
      return res.status(404).json({ message: "Product not found" });
    }

    const adjustProductRating = (productRating) => {
      if (!productRating || productRating < 0) return 0;
      if (productRating > 5) return 5;
      return productRating;
    };

    const newRating = () => {
      if (isUpdate) {
        if (product.qtdRatings === 1 || product.rating < 0) return rating;

        return (
          (product.rating * product.qtdRatings -
            adjustProductRating(cartProduct.rating) +
            rating) /
          product.qtdRatings
        );
      }
      return (
        (product.rating * product.qtdRatings + rating) /
        (product.qtdRatings + 1)
      );
    };

    await Product.findByIdAndUpdate(id, {
      rating: newRating(),
      qtdRatings: isUpdate ? product.qtdRatings : product.qtdRatings + 1,
    });

    res.status(200).json({ message: "Rating updated successfully" });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error PUT /products/rate/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.delete("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct?.id) {
      logger.error({ type: "error", message: "Product doesn't exist" });
      return res.status(404).json({ message: "Product doesn't exist" });
    }
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error DELETE /products/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

module.exports = router;
