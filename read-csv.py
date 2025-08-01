import pandas as pd
import json
import os

# 1. Load the XLSX or CSV
df = pd.read_csv("health.csv")

# 2. Drop any fully-null rows (e.g. that copyright footer)
df = df.dropna(how="all")

# 3. Keep only the columns you need
df = df[[
    "Health Facility Name",
    "HF_Type",
    "Catchment",
    "Latitude",
    "Longitude"
]]

# 4. Drop rows missing coordinates or name
df = df.dropna(subset=["Health Facility Name", "Latitude", "Longitude"])

# 5. Rename & normalize columns
df = df.rename(columns={
    "Health Facility Name": "name",
    "HF_Type": "type",
    "Catchment": "catchment",
    "Latitude": "lat",
    "Longitude": "lon"
})

# 6. Fill missing types
df["type"] = df["type"].fillna("Unknown")

# 7. Coerce catchment to integers
df["catchment"] = (
    pd.to_numeric(
        df["catchment"].astype(str).str.replace(",", ""),
        errors="coerce"
    )
)
df = df.dropna(subset=["catchment"])
df["catchment"] = df["catchment"].astype(int)

# 8. Coerce & round lat/lon to floats
df["lat"] = pd.to_numeric(df["lat"], errors="coerce")
df["lon"] = pd.to_numeric(df["lon"], errors="coerce")
df = df.dropna(subset=["lat", "lon"])
df["lat"] = df["lat"].round(6)
df["lon"] = df["lon"].round(6)

# 9. Add an integer ID (once)
df.insert(0, "id", range(1, len(df) + 1))

# 10. Export to JSON
os.makedirs("backend/data", exist_ok=True)
facilities = df.to_dict(orient="records")
with open("backend/data/facilities.json", "w", encoding="utf-8") as f:
    json.dump(facilities, f, ensure_ascii=False, indent=2)

print(f"Exported {len(facilities)} facilities")
