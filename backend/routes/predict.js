const express = require("express");
const axios = require("axios");
const { requireAuth } = require("./auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  // Example: call ML service
  const { lat, lon, month } = req.query;
  try {
    const resp = await axios.get(
      `http://localhost:5001/predict?lat=${lat}&lon=${lon}&month=${month}`
    );
    res.json(resp.data);
  } catch (e) {
    console.error("Predict error:", e.message);
    res.status(500).json({ error: "ML service failed" });
  }
});

module.exports = router;
