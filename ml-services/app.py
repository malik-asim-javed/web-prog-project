from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pickle
import os

app = Flask(__name__)
CORS(app)  # Enable CORS if frontend/backend are on different ports

model_path = os.path.join("..", "models", "disaster_predictor.pkl")
with open(model_path, "rb") as f:
    model = joblib.load("../models/disaster_predictor.pkl")


@app.route("/predict", methods=["GET"])
@app.route("/predict", methods=["GET"])
def predict():
    try:
        lat = float(request.args.get("lat"))
        lon = float(request.args.get("lon"))
        month = int(request.args.get("month"))

        features = [[lat, lon, month]]
        probability = float(model.predict_proba(features)[0][1])
        risk = bool(probability > 0.6)

        return jsonify({
            "probability": round(probability, 4),
            "risk": risk
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500



if __name__ == "__main__":
    app.run(port=5001)
