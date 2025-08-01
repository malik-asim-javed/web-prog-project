import React, { useEffect, useState } from "react";
import LogoutButton from "./LogoutButton";
import api from "../api";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import "../index.css";

// ─── Heatmap Layer ─────────────────────────────────────────────────────────────
function HeatmapLayer({ points }) {
  const map = useMapEvents({});
  useEffect(() => {
    if (!map) return;
    const gradient = { 0.2: "red", 0.5: "red", 0.8: "orange" };
    const heat = L.heatLayer(points, { radius: 30, blur: 14, gradient });
    heat.addTo(map);
    return () => map.removeLayer(heat);
  }, [map, points]);
  return null;
}

// ─── Map Click Handler ─────────────────────────────────────────────────────────
function MapClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng);
    },
  });
  return null;
}

// ─── Protected Map Page ────────────────────────────────────────────────────────
export default function MapPage() {
  const [history, setHistory] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [riskInfo, setRiskInfo] = useState(null);
  const [clickPos, setClickPos] = useState(null);

  // Load historical points once
  useEffect(() => {
    api
      .get("/api/historical")
      .then((res) =>
        setHistory(res.data.map((d) => [d.latitude, d.longitude, 0.5]))
      )
      .catch(console.error);
  }, []);

  const handleMapClick = ({ lat, lng }) => {
    setClickPos([lat, lng]);
    const month = new Date().getMonth() + 1;

    // 1) Predict
    api
      .get("/api/predict", { params: { lat, lon: lng, month } })
      .then((res) => {
        setRiskInfo({ lat, lon: lng, ...res.data });
        // 2) Fetch facilities
        return api.get("/api/facilities", { params: { lat, lon: lng } });
      })
      .then((res) => setFacilities(res.data.slice(0, 5)))
      .catch(console.error);
  };

  return (
    <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}>
      <LogoutButton />
      <MapContainer
        center={[30, 70]}
        zoom={5}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <HeatmapLayer points={history} />
        <MapClickHandler onClick={handleMapClick} />

        {clickPos && (
          <Marker position={clickPos}>
            <Popup>You clicked here</Popup>
          </Marker>
        )}

        {facilities.map((f) => (
          <Marker
            key={f.id}
            position={[f.lat, f.lon]}
            icon={
              new L.Icon({
                iconUrl:
                  "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
                iconSize: [25, 41],
                iconAnchor: [12, 41],
              })
            }
          >
            <Popup>
              <strong>{f.name}</strong>
              <br />
              {f.type} — {f.distance.toFixed(1)} km
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {riskInfo && (
        <div
          className="box"
          style={{
            position: "absolute",
            top: "1rem",
            right: "1rem",
            zIndex: 1000,
            maxWidth: "300px",
          }}
        >
          <h2 className="subtitle">Location Risk</h2>
          <p>Risk probability: {(riskInfo.probability * 100).toFixed(1)}%</p>
          <p>{riskInfo.risk ? "⚠️ High risk!" : "✅ Low risk"}</p>
          <h3 className="subtitle">Nearest Facilities</h3>
          <ul>
            {facilities.map((f) => (
              <li key={f.id}>
                {f.name} ({f.type}) – {f.distance.toFixed(1)} km away
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
