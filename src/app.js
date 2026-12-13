const express = require("express");
const connectDB = require("./db.js");
const routes = require("./routes/router.js");
const cors = require("cors");
const logger = require("./utils/logger.js");

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb" }));
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production" ? "?" : process.env.FRONTEND_LOCAL,
    credentials: true,
  })
);

connectDB()
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log(`Server is running on port ${process.env.PORT} 🏁`);
    });

    // logger.info({ type: 'info', message: `Server is running on port ${process.env.PORT} 🏁` });
    app.use("/api", routes);
  })
  .catch((err) => {
    logger.error({ type: "error", message: err.message || err });
    console.error("There was an error while connecting to MongoDB: ", err);
  });
