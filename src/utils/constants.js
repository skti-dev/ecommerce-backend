/* 
  - Generating Token to test the API
  const jwt = require("jsonwebtoken");
  const token = jwt.sign({ has_auth: true }, secret, { expiresIn: "1h" });
  console.log({ token });
*/

const secret = process.env.JWT_SECRET;
const secretUser = process.env.JWT_SECRET_USER;

const galleryEndpoint = process.env.GALLERY_ENDPOINT;

const paymentStatus = [
  {
    label: "Aguardando pagamento",
    value: "pending",
  },
  {
    label: "Pagamento aprovado",
    value: "approved",
  },
  {
    label: "Pagamento recusado",
    value: "refused",
  },
  {
    label: "Pagamento em análise",
    value: "analyzing",
  },
  {
    label: "Pagamento estornado",
    value: "refunded",
  },
  {
    label: "Cancelado",
    value: "canceled",
  },
];

const deliveryStatus = [
  {
    label: "Aguardando retirada/Pendente de envio",
    value: "pending",
  },
  {
    label: "Em trânsito",
    value: "transit",
  },
  {
    label: "Entregue",
    value: "delivered",
  },
  {
    label: "Cancelado",
    value: "canceled",
  },
];

const orderStatus = [
  {
    label: "Aguardando aprovação",
    value: "pending",
  },
  {
    label: "Em produção",
    value: "processing",
  },
  {
    label: "Pronto",
    value: "ready",
  },
  {
    label: "Entregue",
    value: "delivered",
  },
  {
    label: "Cancelado",
    value: "canceled",
  },
  {
    label: "Finalizado",
    value: "finished",
  },
];

module.exports = {
  secret,
  secretUser,
  paymentStatus,
  deliveryStatus,
  orderStatus,
  galleryEndpoint,
};
