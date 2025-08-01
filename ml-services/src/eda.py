import pandas as pd

df = pd.read_csv("data/disaster.csv", parse_dates=["start_date","end_date"])

print("Rows:", len(df))
print("Columns:", df.columns.tolist())
print("Date range:", df.start_date.min(), "to", df.end_date.max())
print("\nMissing values per column:")
print(df.isnull().sum())

if "Region" in df.columns:
    print("\nTop regions by count:")
    print(df["Region"].value_counts().head())

sample = df.sample(min(500, len(df)), random_state=42)
print(f"\nSample of {len(sample)} lat/lon values:")
print(sample[["latitude","longitude"]].describe())
