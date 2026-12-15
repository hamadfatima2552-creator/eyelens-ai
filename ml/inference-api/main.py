import io
import os
import urllib.request
from pathlib import Path
import numpy as np
import onnxruntime as ort
from PIL import Image
from fastapi import FastAPI, File, Header, HTTPException, UploadFile

app = FastAPI(title="EyeLens AI Internal Inference API", version="1.0.0")

BASE_DIR = Path(__file__).resolve().parent
CANDIDATE_PATHS = [
    os.environ.get("MODEL_PATH", ""),
    str(BASE_DIR / "eyelens_dr_efficientnetb0.onnx"),
    str(BASE_DIR.parent / "model" / "eyelens_dr_efficientnetb0.onnx"),
    "/tmp/eyelens_dr_efficientnetb0.onnx",
]
MODEL_URL = os.environ.get("MODEL_URL", "").strip().strip('"').strip("'")
API_KEY = os.environ.get("INFERENCE_API_KEY", "").strip().strip('"').strip("'")
MAX_UPLOAD_BYTES = int(os.environ.get("MAX_UPLOAD_MB", "4")) * 1024 * 1024

_session: ort.InferenceSession | None = None


def resolve_model_file() -> str:
    for p in CANDIDATE_PATHS:
        if p and os.path.isfile(p):
            return p

    if MODEL_URL:
        tmp_path = "/tmp/eyelens_dr_efficientnetb0.onnx"
        if not os.path.isfile(tmp_path):
            urllib.request.urlretrieve(MODEL_URL, tmp_path)
        if os.path.isfile(tmp_path):
            return tmp_path

    raise RuntimeError(
        "ONNX model file not found. Bundle eyelens_dr_efficientnetb0.onnx in ml/inference-api/ or set MODEL_URL."
    )


def get_session() -> ort.InferenceSession:
    global _session
    if _session is None:
        model_file = resolve_model_file()
        _session = ort.InferenceSession(model_file, providers=["CPUExecutionProvider"])
    return _session


def preprocess_fundus_tf_parity(raw_bytes: bytes, out_h: int = 224, out_w: int = 224) -> np.ndarray:
    """
    Exact TensorFlow 2 `tf.image.resize(..., method='bilinear', antialias=False)`
    (half-pixel centers, RGB float32 in [0, 255]) for EfficientNetB0 parity.
    """
    img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    src = np.asarray(img, dtype=np.float32)
    in_h, in_w, _ = src.shape

    sy = np.clip((np.arange(out_h, dtype=np.float32) + 0.5) * (in_h / out_h) - 0.5, 0.0, in_h - 1.0)
    sx = np.clip((np.arange(out_w, dtype=np.float32) + 0.5) * (in_w / out_w) - 0.5, 0.0, in_w - 1.0)

    y0 = np.floor(sy).astype(np.int32)
    x0 = np.floor(sx).astype(np.int32)
    y1 = np.minimum(y0 + 1, in_h - 1)
    x1 = np.minimum(x0 + 1, in_w - 1)

    dy = (sy - y0)[:, None, None]
    dx = (sx - x0)[None, :, None]

    top = src[y0][:, x0] * (1.0 - dx) + src[y0][:, x1] * dx
    bot = src[y1][:, x0] * (1.0 - dx) + src[y1][:, x1] * dx
    resized = top * (1.0 - dy) + bot * dy
    return np.expand_dims(resized.astype(np.float32), axis=0)


@app.get("/health")
def health():
    model_ready = any(p and os.path.isfile(p) for p in CANDIDATE_PATHS) or bool(MODEL_URL)
    return {"status": "ok", "modelReady": model_ready}


@app.post("/predict")
async def predict(
    image: UploadFile = File(...),
    authorization: str | None = Header(default=None),
):
    if API_KEY and authorization != f"Bearer {API_KEY}":
        raise HTTPException(status_code=401, detail="Unauthorized")

    raw = await image.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Empty image file")
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds upload size limit")

    try:
        batch = preprocess_fundus_tf_parity(raw)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid or corrupted image file") from exc

    try:
        sess = get_session()
        input_name = sess.get_inputs()[0].name
        output_name = sess.get_outputs()[0].name
        outputs = sess.run([output_name], {input_name: batch})[0][0]
        scores = [float(x) for x in outputs]
        return {"scores": scores}
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Inference failed") from exc
