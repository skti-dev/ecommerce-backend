const mongoose = require("mongoose");

const informationSchema = new mongoose.Schema(
  {
    pageTitle: {
      type: String,
      required: false,
      default: "E-commerce por Augusto Seabra",
    },
    faviconImage: {
      type: String,
      required: false,
    },
    brandName: {
      type: String,
      required: false,
    },
    brandShortName: {
      type: String,
      required: false,
    },
    brandImage: {
      type: String,
      required: false,
    },
    brandImageDarkMode: {
      type: String,
      required: false,
    },
    brandDocument: {
      type: String,
      required: false,
    },
    brandSendWithdrawalFor: {
      type: String,
      required: false,
    },
    pageLayout: {
      type: Object,
      required: false,
      default: {
        content: {
          layoutType: "all",
          categories: [],
        },
      },
    },
    socialMedias: {
      type: Object,
      required: false,
    },
    address: {
      type: Object,
      required: false,
      default: {
        street: "",
        number: "",
        complement: "",
        neighborhood: "",
        city: "",
        state: "",
        country: "",
        zipCode: "",
      },
    },
    delivery: {
      type: Object,
      required: false,
      default: {
        address: {
          street: "",
          number: "",
          complement: "",
          neighborhood: "",
          city: "",
          state: "",
          country: "",
          zipCode: "",
        },
        hasWithdrawal: false,
        hasMelhorEnvio: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Information = mongoose.model("Information", informationSchema);

module.exports = Information;
