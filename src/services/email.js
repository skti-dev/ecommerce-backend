const nodemailer = require("nodemailer");
const logger = require("../utils/logger");

const transporter = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

const sendEmail = async (email, subject, html, attachments) => {
  try {
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: email,
      subject,
      html,
      attachments,
    });
  } catch (err) {
    logger.error({ type: "error", message: err.message || err });
    console.error("Error sending email: ", err);
  }
};

module.exports = { sendEmail };
