const mongoose = require("mongoose");

const updateSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Update = mongoose.model("Update", updateSchema);

module.exports = Update;
