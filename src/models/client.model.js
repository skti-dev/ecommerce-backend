const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    machineId: {
      type: String,
      required: true,
    },
    anonymous: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Client = mongoose.model("Client", clientSchema);

module.exports = Client;
