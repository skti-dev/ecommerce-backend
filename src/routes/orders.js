const express = require("express");

const Order = require("../models/order.model.js");
const router = express.Router();

const {
  paymentStatus,
  deliveryStatus,
  orderStatus,
} = require("../utils/constants.js");

const authAdminMiddleware = require("../middleware/authAdmin.js");
const { sendEmail } = require("../services/email.js");
const Information = require("../models/information.model.js");

const { CopyAndPaste, QrCodeImage } = require("pixjs");
const fs = require("fs");
const path = require("path");
const logger = require("../utils/logger.js");

router.get("/", authAdminMiddleware, async (_req, res) => {
  try {
    const orders = await Order.find({});
    if (!orders?.length) return res.status(204).send();
    res.status(200).json(orders);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /orders: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order?.id) {
      logger.error({
        type: "error",
        message: "No order was found with given ID",
      });
      return res.status(400).json({
        message: "No order was found with given ID",
      });
    }
    res.status(200).json(order);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /orders/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/number/:orderNumber", async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order?.id) {
      logger.error({
        type: "error",
        message: "No order was found with given order number",
      });
      return res.status(400).json({
        message: "No order was found with given order number",
      });
    }
    res.status(200).json(order);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /orders/number/:orderNumber: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.get("/verify/:orderNumber", async (req, res) => {
  try {
    const { cpf } = req.query;

    const order = await Order.findOne({
      orderNumber: req.params.orderNumber,
      "costumer.cpf": cpf,
    });
    if (!order?.id) {
      logger.error({
        type: "error",
        message: "No order was found with given order number and CPF",
      });
      return res.status(400).json({
        message: "No order was found with given order number and CPF",
      });
    }
    res.status(200).json(order);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error GET /orders/verify/:orderNumber: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const { freight, totalPrice, costumer } = req.body;
    if (!totalPrice || totalPrice < 5) {
      logger.error({
        type: "error",
        message: "Total price must be at least 5",
      });
      return res.status(400).json({
        message: "Total price must be at least 5",
      });
    }

    if (!freight?.id && !costumer.userGoGetIt) {
      logger.error({
        type: "error",
        message: "Please provide freight or userGoGetIt",
      });
      return res.status(400).json({
        message: "Please provide freight or userGoGetIt",
      });
    }

    req.body.costumer.phone = req.body.costumer.phone.replace(/\D/g, "");
    req.body.costumer.cpf = req.body.costumer.cpf.replace(/\D/g, "");

    const totalOrder = await Order.find({}).countDocuments();
    req.body.orderNumber = `${totalOrder + 1}`;

    const order = await Order.create(req.body);
    if (!order?.id) {
      logger.error({
        type: "error",
        message: "Order couldn't be created, verify current body",
      });
      return res.status(400).json({
        message: "Order couldn't be created, verify current body",
      });
    }

    const information = await Information.find({});
    const { brandName, brandDocument, brandSendWithdrawalFor } = information[0];

    const pixInfos = {
      name: process.env.PIX_NAME,
      key: process.env.PIX_KEY,
      amount: Math.floor(parseInt(totalPrice)), // Passando centavos esta dando erro no codigo pix
      city: process.env.PIX_CITY,
      id: "PAGAMENTO",
      type: process.env.PIX_KEY_TYPE || "cpf",
    };

    const copyAndPaste = CopyAndPaste(pixInfos);

    const qrCode = QrCodeImage({
      ...pixInfos,
      path: "./src/assets/",
    });

    const qrCodePath = path.resolve(qrCode.path);

    await new Promise((resolve, reject) => {
      const checkFileExists = setInterval(() => {
        if (fs.existsSync(qrCodePath)) {
          clearInterval(checkFileExists);
          resolve();
        }
      }, 100);
    });

    const qrCodeImage = fs.readFileSync(qrCode.path);

    const emailHtml = `
      <div style="padding: 15px; background-color: #EEE;">
        <p>Olá <strong>${costumer.name}</strong>,</p>
        <p>Seu pedido foi recebido por nós da ${brandName}! O total da sua compra foi de <strong>R$${totalPrice}</strong>.</p>
        <a style="text-decoration: none; background-color: #054279; border: none; cursor: pointer; border-radius: 3px;color: #FFF;font-weight: bold; margin-bottom: 20px;  padding: 5px 10px" href="http://localhost:5173/#/success/${
          order.orderNumber
        }">Acompanhar pedido</a></p>
        <hr style="height: 1px; border: none; width: 100%; background-color: #CCC" />
        <p>Para efetuar o pagamento via PIX, utilize os dados abaixo:</p>
        <img src="cid:qrCodeImage" alt="QR Code" />
        <p style="text-align: center; border-radius: 3px; color: #FFF; font-weight: bold; background-color: #054279; padding: 5px 10px">${
          copyAndPaste.payload
        }</p>
        ${
          brandSendWithdrawalFor
            ? `
          <p>Ao efetuar o pagamento, envie o comprovante para <strong>${brandSendWithdrawalFor}<strong>.</p>
        `
            : ""
        }
        <br />
        <br />
        <footer>
          <p>© ${brandName} | ${brandDocument} - Todos os direitos reservados.</p>
        </footer>
      </div>
    `;

    const attachments = [
      {
        filename: qrCode.image,
        content: qrCodeImage,
        cid: "qrCodeImage",
      },
    ];

    sendEmail(
      costumer.email,
      `${brandName} - Pedido recebido com sucesso!`,
      emailHtml,
      attachments
    )
      .then(() => console.log("Email sent successfully"))
      .catch((err) => {
        logger.error({ type: "error", message: err.message || err });
        console.error("Error sending email: ", err);
      })
      .finally(() => {
        fs.unlinkSync(qrCodePath);
      });

    res.status(200).json(order);
  } catch (err) {
    console.error("Error POST /orders: ", err);
    logger.error({ type: "error", message: err.message || err });
    res.status(500).json({
      message: err.message || err,
    });
  }
});

router.put("/:id", authAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findByIdAndUpdate(id, req.body);
    if (!order?.id) return res.status(404).json({ message: "Order not found" });
    const updatedOrder = await Order.findById(id);

    const information = await Information.find({});
    const { brandName, brandDocument } = information[0];

    const orderLabel = orderStatus.find(
      (status) => status.value === updatedOrder.orderStatus
    ).label;
    const paymentLabel = paymentStatus.find(
      (status) => status.value === updatedOrder.paymentStatus
    ).label;
    const deliveryLabel = deliveryStatus.find(
      (status) => status.value === updatedOrder.deliveryStatus
    ).label;

    const defaultStatusChangeHtml = `
      <p>Seu pedido foi atualizado!</p>
      <br />
      <ul>
        <li> Status do pedido: ${orderLabel} </li> 
        <li> Status de pagamento: ${paymentLabel} </li>
        <li> Status de entrega: ${deliveryLabel} </li>
      </ul>
    `;

    const rateOrderHtml = `
      <p>Avalie seu pedido!</p>
      <p>Notamos que seu pedido foi entregue. Que tal avaliar os itens do seu pedido?</p>
      <a style="text-decoration: none; background-color: #054279; border: none; cursor: pointer; border-radius: 3px;color: #FFF;font-weight: bold; margin-bottom: 20px; padding: 5px 10px" href="http://localhost:5173/#/rate/${order.orderNumber}">Avaliar pedido</a></p>
    `;

    const emailHtml = `<div style="padding: 15px; background-color: #EEE;">
        <p>Olá <strong>${updatedOrder.costumer.name}</strong>,</p>
        ${
          updatedOrder.deliveryStatus !== "delivered"
            ? defaultStatusChangeHtml
            : rateOrderHtml
        }
        <br />
        <p>Para mais informações sobre o pedido, acesse o link abaixo:</p>
        <a style="text-decoration: none; background-color: #054279; border: none; cursor: pointer; border-radius: 3px;color: #FFF;font-weight: bold; margin-bottom: 20px; padding: 5px 10px" href="http://localhost:5173/#/success/${
          order.orderNumber
        }">Acompanhar pedido</a></p>
        <br />
        <br />
        <footer>
          <p>© ${brandName} | ${brandDocument} - Todos os direitos reservados.</p>
        </footer>
      </div>`;

    sendEmail(
      updatedOrder.costumer.email,
      `${brandName} - Atualização do pedido #${updatedOrder.orderNumber}`,
      emailHtml
    )
      .then(() => console.log("Email sent successfully"))
      .catch((err) => console.error("Error sending email: ", err));

    res.status(200).json(updatedOrder);
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error PUT /orders/:id: ", err);
    res.status(500).json({
      message: err.message || err,
    });
  }
});

module.exports = router;
