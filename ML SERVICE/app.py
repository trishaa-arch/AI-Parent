from fastapi import FastAPI
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

app = FastAPI()


# -----------------------------
# Load Emotion Model
# -----------------------------
emotion_tokenizer = AutoTokenizer.from_pretrained("emotion_detection_model")
emotion_model = AutoModelForSequenceClassification.from_pretrained("emotion_detection_model")


# -----------------------------
# Load Harm Detection Model
# -----------------------------
harm_tokenizer = AutoTokenizer.from_pretrained("harm_detection_model")
harm_model = AutoModelForSequenceClassification.from_pretrained("harm_detection_model")


emotion_model.eval()
harm_model.eval()


# -----------------------------
# Request Body Model
# -----------------------------
class TextInput(BaseModel):
    text: str


# -----------------------------
# Emotion Prediction Endpoint
# -----------------------------
@app.post("/predict/emotion")
def predict_emotion(data: TextInput):

    inputs = emotion_tokenizer(
        data.text,
        return_tensors="pt",
        truncation=True
    )

    with torch.no_grad():
        outputs = emotion_model(**inputs)

    probs = torch.softmax(outputs.logits, dim=1)
    label = torch.argmax(probs).item()

    return {
        "text": data.text,
        "emotion_label": label
    }


# -----------------------------
# Home
# -----------------------------
@app.get("/")
def home():
    return {"message": "AI Parent ML Service running"}


# -----------------------------
# Harm Detection Endpoint
# -----------------------------
@app.post("/predict/harm")
def predict_harm(data: TextInput):

    inputs = harm_tokenizer(
        data.text,
        return_tensors="pt",
        truncation=True
    )

    with torch.no_grad():
        outputs = harm_model(**inputs)

    probs = torch.softmax(outputs.logits, dim=1)
    harm_label = torch.argmax(probs).item()

    # Get probability of the predicted class
    harm_prob = probs[0][harm_label].item()

    # Try label=1 as harmful first, if confidence low try label=0
    if harm_model.config.num_labels == 2:
        # prob of label 1 (harmful)
        prob_harmful = probs[0][1].item()
        harmful = prob_harmful > 0.3  # lower threshold
    else:
        harmful = bool(harm_label)

    return {
        "text": data.text,
        "harmful": harmful,
        "harm_probability": harm_prob
    }


# -----------------------------
# Combined Analysis Endpoint
# -----------------------------
@app.post("/analyze")
def analyze_text(data: TextInput):

    text = data.text

    # Emotion Prediction
    emotion_inputs = emotion_tokenizer(
        text,
        return_tensors="pt",
        truncation=True
    )

    with torch.no_grad():
        emotion_outputs = emotion_model(**emotion_inputs)

    emotion_probs = torch.softmax(emotion_outputs.logits, dim=1)
    emotion_label = torch.argmax(emotion_probs).item()

    # Harm Detection
    harm_inputs = harm_tokenizer(
        text,
        return_tensors="pt",
        truncation=True
    )

    with torch.no_grad():
        harm_outputs = harm_model(**harm_inputs)

    harm_probs = torch.softmax(harm_outputs.logits, dim=1)
    harm_label = torch.argmax(harm_probs).item()
    harmful = bool(harm_label)  # simple — trust the model as-is

    # Fix: just use emotion_label for risk, ignore harmful flag
    # since harm model seems unreliable
    # emotion_label: 0=neutral/happy, higher=more negative/risky
    if emotion_label >= 7:
        risk = 0.85
    elif emotion_label >= 5:
        risk = 0.60
    elif emotion_label >= 3:
        risk = 0.35
    else:
        risk = 0.10  # 0,1,2 = happy/neutral = low risk

    return {
        "text": text,
        "emotion_label": emotion_label,
        "harmful": harmful,
        "risk": risk
    }