import pandas as pd
import numpy as np
from datetime import datetime

df = pd.read_csv("./data/disaster.csv", parse_dates=["start_date", "end_date"])

lat_min, lat_max = df.latitude.min(), df.latitude.max()
lon_min, lon_max = df.longitude.min(), df.longitude.max()
lat_bins = np.arange(np.floor(lat_min), np.ceil(lat_max)+1, 1.0)
lon_bins = np.arange(np.floor(lon_min), np.ceil(lon_max)+1, 1.0)

rows = []
for i in range(len(lat_bins)-1):
    for j in range(len(lon_bins)-1):
        cell_lat = (lat_bins[i] + lat_bins[i+1]) / 2
        cell_lon = (lon_bins[j] + lon_bins[j+1]) / 2
        for month in range(1, 13):
            rows.append({"lat": cell_lat, "lon": cell_lon, "month": month})
grid_df = pd.DataFrame(rows)


def overlaps(cell_lat, cell_lon, month):
    lat_mask = df.latitude.between(cell_lat - 0.5, cell_lat + 0.5)
    lon_mask = df.longitude.between(cell_lon - 0.5, cell_lon + 0.5)
    subset = df[lat_mask & lon_mask]
    if subset.empty:
        return 0
    
    year = int(subset.start_date.dt.year.min())
    month = int(month)
    
    month_start = datetime(year, month, 1)
    next_month = month % 12 + 1
    year_next = year + (month == 12)
    month_end = datetime(year_next, next_month, 1)
    
    for _, r in subset.iterrows():
        if not (r.end_date < month_start or r.start_date >= month_end):
            return 1
    return 0

grid_df["y"] = grid_df.apply(
    lambda r: overlaps(r.lat, r.lon, r.month), axis=1
)

out_path = "./data/grid_monthly_labels.csv"
grid_df.to_csv(out_path, index=False)
print(f"Saved {len(grid_df)} rows to {out_path}")
