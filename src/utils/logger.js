const { createLogger, format, transports } = require("winston");
const { combine, timestamp, printf } = format;

// Definir o formato do log
const logFormat = printf(({ level, message, timestamp }) => {
  return `${timestamp} [${level}]: ${message}`;
});

// Criar o logger
const logger = createLogger({
  format: combine(timestamp(), logFormat),
  transports: [
    new transports.Console(),
    new transports.File({ filename: "logs/ecommerce-backend.log" }),
  ],
});

module.exports = logger;
