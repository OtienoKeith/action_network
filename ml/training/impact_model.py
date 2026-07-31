from __future__ import annotations

from pathlib import Path
import pickle

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from data_prep import generate_training_data


MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "impact_model.pkl"


def train(rows: int = 4_000) -> Pipeline:
    X, y = generate_training_data(rows=rows)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    numeric = [
        "hazard_magnitude",
        "rate_of_change",
        "population_density",
        "prior_food_security",
    ]
    categorical = ["livelihood_zone"]
    preprocess = ColumnTransformer(
        [
            ("numeric", StandardScaler(), numeric),
            ("categorical", OneHotEncoder(handle_unknown="ignore", sparse_output=False), categorical),
        ]
    )
    pipeline = Pipeline(
        [
            ("preprocess", preprocess),
            (
                "classifier",
                HistGradientBoostingClassifier(
                    learning_rate=0.08,
                    max_iter=180,
                    max_leaf_nodes=20,
                    random_state=42,
                ),
            ),
        ]
    )
    pipeline.fit(X_train, y_train)
    predictions = pipeline.predict(X_test)
    print(f"Accuracy: {accuracy_score(y_test, predictions):.3f}")
    print(classification_report(y_test, predictions))
    print("Confusion matrix:")
    print(confusion_matrix(y_test, predictions, labels=["low", "medium", "high", "severe"]))

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    with MODEL_PATH.open("wb") as model_file:
        pickle.dump(pipeline, model_file)
    print(f"Saved model to {MODEL_PATH}")
    return pipeline


if __name__ == "__main__":
    train()

