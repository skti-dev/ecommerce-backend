const mongoose = require("mongoose");

const slideSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      default: "",
    },
    image: {
      type: String,
      required: false,
    },
    backgroundColor: {
      type: String,
      required: false,
      default: "#FFF",
    },
  },
  {
    timestamps: true,
  }
);

const Slide = mongoose.model("Slide", slideSchema);

module.exports = Slide;
