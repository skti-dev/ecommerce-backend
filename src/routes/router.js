const express = require("express");
const router = express.Router();

const productsRoutes = require("./products.js");
const slidesRoutes = require("./slides.js");
const updatesRoutes = require("./updates.js");
const informationRoutes = require("./information.js");
const categoriesRoutes = require("./categories.js");
const loginRoutes = require("./login.js");
const couponRoutes = require("./coupon.js");
const ordersRoutes = require("./orders.js");
const freightRoutes = require("./freight.js");
const imagesRoutes = require("./images.js");
const pixRoutes = require("./pix.js");
const authRoutes = require("./authUser.js");

router.use("/products", productsRoutes);
router.use("/slides", slidesRoutes);
router.use("/updates", updatesRoutes);
router.use("/information", informationRoutes);
router.use("/categories", categoriesRoutes);
router.use("/login", loginRoutes);
router.use("/coupons", couponRoutes);
router.use("/orders", ordersRoutes);
router.use("/freight", freightRoutes);
router.use("/images", imagesRoutes);
router.use("/pix", pixRoutes);
router.use("/auth", authRoutes);

module.exports = router;
