import os
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.utils import resample
import joblib


def main():
    df = pd.read_csv("../data/grid_monthly_labels.csv")

    df_majority = df[df.y == 0]
    df_minority = df[df.y == 1]

    df_minority_up = resample(
        df_minority, replace=True, n_samples=len(df_majority), random_state=42
    )
    df_balanced = pd.concat([df_majority, df_minority_up]).sample(
        frac=1, random_state=42
    )

    X = df_balanced[["lat", "lon", "month"]]
    y = df_balanced["y"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    print("\nClassification Report:\n")
    print(classification_report(y_test, y_pred, digits=4))

    cm = confusion_matrix(y_test, y_pred)
    print("Confusion Matrix:\n", cm)

    os.makedirs("../models", exist_ok=True)
    model_path = "../models/disaster_predictor.pkl"
    joblib.dump(model, model_path)
    print(f"\n Model trained and saved to {model_path}")


if __name__ == "__main__":
    main()
