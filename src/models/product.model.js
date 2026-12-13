const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    cst: {
      // código de situação tributária (CST)
      type: String,
      required: true,
      default: "",
    },
    ncmsh: {
      // NCM/SH (Nomenclatura Comum do Mercosul/Sistema Harmonizado)
      type: String,
      required: true,
      default: "",
    },
    product_name: {
      type: String,
      required: true,
      default: "",
    },
    product_query_name: {
      type: String,
      required: true,
      default: "",
    },
    is_active: {
      type: Boolean,
      required: false,
      default: true,
    },
    product_category: {
      type: Array,
      required: false,
      default: [],
    },
    price: {
      type: Number,
      required: true,
      default: 0,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
    },
    images: {
      type: Array,
      required: false,
    },
    discount_percentage: {
      type: Number,
      required: false,
      default: 0,
    },
    measure_unit: {
      type: String,
      required: true,
      default: "",
    },
    dimensions: {
      type: Object,
      required: true,
      default: {
        height: 0,
        width: 0,
        length: 0,
        weight: 0,
      },
    },
    rating: {
      type: Number,
      required: false,
      default: -1,
    },
    qtdRatings: {
      type: Number,
      required: false,
      default: 0,
    },
    description: {
      type: String,
      required: false,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
