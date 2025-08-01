import pandas as pd
import os
import json

# 1. Read the cleaned CSV (from wherever it lives)
df = pd.read_csv("./data/disaster.csv", parse_dates=["start_date","end_date"])

# 2. Convert to records
records = df.to_dict(orient="records")

# 3. Ensure backend/data exists
os.makedirs("backend/data", exist_ok=True)

# 4. Write JSON
with open("backend/data/disasters.json", "w", encoding="utf-8") as f:
    json.dump(records, f, default=str, indent=2)

print(f"Exported {len(records)} records to backend/data/disasters.json")
