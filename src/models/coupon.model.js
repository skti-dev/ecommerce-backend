const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      default: "",
    },
    discount_percentage: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Coupon = mongoose.model("Coupon", couponSchema);

module.exports = Coupon;
