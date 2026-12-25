from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://smart-crop-alpha.vercel.app"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("crop_model.pkl")


class CropInput(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float


@app.get("/")
def home():
    return {"message": "Crop API running"}


@app.post("/predict")
def predict(data: CropInput):
    df = pd.DataFrame([data.model_dump()])
    probs = model.predict_proba(df)[0]
    classes = model.classes_

    top3 = sorted(zip(classes, probs), key=lambda x: x[1], reverse=True)[:3]

    return {
        "predictions": [
            {"crop": crop, "probability": round(float(p) * 100, 2)}
            for crop, p in top3
        ]
    }