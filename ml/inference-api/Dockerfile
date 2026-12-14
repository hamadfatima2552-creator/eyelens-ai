FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py .
# Place eyelens_dr_efficientnetb0.onnx in this folder before building the Docker image
COPY eyelens_dr_efficientnetb0.onnx .

EXPOSE 7860
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
