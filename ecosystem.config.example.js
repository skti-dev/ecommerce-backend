// Copie para ecosystem.config.js (ignorado pelo git).
// Segredos ficam no .env (carregado por `require('dotenv/config')` em index.js):
// DB_PASSWORD, JWT_SECRET, JWT_SECRET_USER, GMAIL_USER, GMAIL_PASS,
// MELHORENVIO_SECRET, GALLERY_ENDPOINT, FRONTEND_LOCAL
module.exports = {
  apps: [
    {
      name: "ecommerce-backend",
      script: "./index.js",
      env_production: {
        NODE_ENV: "production",
        PORT: 8005,
      },
      env_development: {
        NODE_ENV: "development",
        PORT: 8005,
      },
    },
  ],
};
