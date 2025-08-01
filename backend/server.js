require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const { router: authRoutes } = require("./routes/auth");
const historicalRoutes = require("./routes/historical");
const predictRoutes = require("./routes/predict");
const facilityRoutes = require("./routes/facilities");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser()); // <— must come before protected routes

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("\n=== MongoDB connected ===\n"))
  .catch((e) => {
    console.error("Mongo connect error:", e);
    process.exit(1);
  });

app.use("/api/auth", authRoutes);
app.use("/api/historical", historicalRoutes);
app.use("/api/predict", predictRoutes);
app.use("/api/facilities", facilityRoutes);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
