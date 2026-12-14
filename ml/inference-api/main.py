import io
import os
import numpy as np
import onnxruntime as ort
from PIL import Image
from fastapi import FastAPI, File, Header, HTTPException, UploadFile

app = FastAPI(title="EyeLens AI Inference API", version="1.0.0")

MODEL_PATH = os.environ.get("MODEL_PATH", "eyelens_dr_efficientnetb0.onnx")
API_KEY = os.environ.get("INFERENCE_API_KEY", "")

session = None


def get_session():
    global session
    if session is None:
        if not os.path.exists(MODEL_PATH):
            raise RuntimeError(f"ONNX model not found at {MODEL_PATH}")
        session = ort.InferenceSession(MODEL_PATH, providers=["CPUExecutionProvider"])
    return session


@app.get("/health")
def health():
    return {"status": "ok", "modelExists": os.path.exists(MODEL_PATH)}


@app.post("/predict")
async def predict(
    image: UploadFile = File(...),
    authorization: str | None = Header(default=None),
):
    if API_KEY:
        if authorization != f"Bearer {API_KEY}":
            raise HTTPException(status_code=401, detail="Unauthorized")

    raw = await image.read()
    try:
        img = Image.open(io.BytesIO(raw)).convert("RGB")
        img = img.resize((224, 224), Image.Resampling.BILINEAR)
        arr = np.asarray(img, dtype=np.float32)  # [0, 255] for EfficientNetB0
        batch = np.expand_dims(arr, axis=0)      # [1, 224, 224, 3] NHWC
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid image file") from exc

    sess = get_session()
    input_name = sess.get_inputs()[0].name
    output_name = sess.get_outputs()[0].name
    outputs = sess.run([output_name], {input_name: batch})[0][0]
    scores = [float(x) for x in outputs]
    return {"scores": scores}
