const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    cart: {
      type: Array,
      required: true,
      default: [],
    },
    totalDiscount: {
      type: String,
      required: false,
      default: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      default: 5,
    },
    formattedPrice: {
      type: String,
      required: true,
      default: "R$ 5,00",
    },
    paymentStatus: {
      type: String,
      required: true,
      default: "pending",
    },
    deliveryStatus: {
      type: String,
      required: true,
      default: "pending",
    },
    orderStatus: {
      type: String,
      required: true,
      default: "pending",
    },
    costumer: {
      type: Object,
      required: true,
      default: {
        name: "",
        email: "",
        phone: "",
        cpf: "",
        address: {
          cep: "",
          number: "",
          complement: "",
          neighborhood: "",
          city: "",
          state: "",
          street: "",
        },
        userGoGetIt: false,
      },
    },
    freight: {
      type: Object,
      required: false,
      default: {
        id: "",
        name: "",
        price: "",
        delivery_range: "",
      },
    },
    userGoGetIt: {
      type: Boolean,
      required: false,
      default: false,
    },
    orderNumber: {
      type: String,
      required: false,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
