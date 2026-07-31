from __future__ import annotations

import numpy as np
import pandas as pd


LIVELIHOODS = ["pastoral", "agropastoral", "agricultural", "urban"]


def generate_training_data(rows: int = 4_000, seed: int = 42) -> tuple[pd.DataFrame, pd.Series]:
    """Generate a reproducible prototype dataset with transparent risk assumptions."""
    rng = np.random.default_rng(seed)
    frame = pd.DataFrame(
        {
            "hazard_magnitude": rng.uniform(0, 10, rows),
            "rate_of_change": rng.normal(0, 3, rows).clip(-10, 10),
            "population_density": rng.lognormal(4.2, 0.85, rows).clip(1, 2_000),
            "livelihood_zone": rng.choice(LIVELIHOODS, rows, p=[0.35, 0.3, 0.25, 0.1]),
            "prior_food_security": rng.integers(1, 6, rows),
        }
    )
    livelihood_risk = frame["livelihood_zone"].map(
        {"pastoral": 14, "agropastoral": 10, "agricultural": 7, "urban": 4}
    )
    latent_score = (
        frame["hazard_magnitude"] * 5.4
        + frame["rate_of_change"].abs() * 1.6
        + np.log1p(frame["population_density"]) * 2.1
        + frame["prior_food_security"] * 4.5
        + livelihood_risk
        + rng.normal(0, 5, rows)
    )
    labels = pd.cut(
        latent_score,
        bins=[-np.inf, 38, 58, 76, np.inf],
        labels=["low", "medium", "high", "severe"],
    )
    return frame, labels.astype(str)


if __name__ == "__main__":
    X, y = generate_training_data()
    output = X.assign(severity=y)
    output.to_csv("synthetic_impact_training.csv", index=False)
    print(f"Wrote {len(output):,} rows to synthetic_impact_training.csv")

