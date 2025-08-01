const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();

function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (x) => (x * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

router.get("/", (req, res) => {
  const facs = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../data/facilities.json"))
  );
  if (req.query.lat && req.query.lon) {
    const lat = parseFloat(req.query.lat);
    const lon = parseFloat(req.query.lon);
    facs.forEach((f) => {
      f.distance = haversine(lat, lon, f.lat, f.lon);
    });
    facs.sort((a, b) => a.distance - b.distance);
  }
  res.json(facs);
});

module.exports = router;
