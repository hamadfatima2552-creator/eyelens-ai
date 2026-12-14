# Phase 4 — Google Colab Training Guide (IDRiD + EfficientNetB0)

This guide walks you step by step through training the real **EyeLens AI** diabetic retinopathy grading model in **Google Colab** using the public, de-identified **IDRiD** dataset.

## 1. Download the IDRiD Disease Grading dataset
1. Download **B. Disease Grading** from the official IEEE DataPort IDRiD dataset (CC BY 4.0) or an official mirror containing the exact same files:
   - `1. Original Images/a. Training Set/` (413 `.jpg` fundus images)
   - `1. Original Images/b. Testing Set/` (103 `.jpg` fundus images)
   - `2. Groundtruths/a. IDRiD_Disease Grading_Training Labels.csv`
   - `2. Groundtruths/b. IDRiD_Disease Grading_Testing Labels.csv`
2. Upload the unzipped `B. Disease Grading` folder to your Google Drive at:
   ```
   /content/drive/MyDrive/EyeLens-AI/B. Disease Grading
   ```
   Training checkpoints and exported artifacts are saved automatically to:
   ```
   /content/drive/MyDrive/EyeLens-AI/phase4_outputs
   ```

## 2. Open the notebook in Google Colab
1. Go to https://colab.research.google.com.
2. Click **File → Upload notebook** and select:
   `eyelens-ai/ml/notebooks/EyeLens_DR_EfficientNetB0_IDRiD.ipynb`
3. Turn on the free GPU:
   **Runtime → Change runtime type → Hardware accelerator → T4 GPU → Save**.

## 3. Run the notebook cell by cell
1. **Section 1**: Checks GPU (`nvidia-smi`) and installs `tf2onnx`, `onnxruntime`, `scikit-learn`, `seaborn`.
2. **Section 2**: Mounts your Google Drive and locates the IDRiD images and CSV label files automatically.
3. **Section 3**: Prints exact image counts per grade (0–4), creates a stratified 80/20 Train/Validation split (keeping the 103-image official Testing Set completely untouched), and saves `dataset_distribution.png`.
4. **Section 4**: Computes balanced class weights and builds the deterministic `224 × 224` RGB `[0, 255]` float32 preprocessing pipeline.
5. **Section 5 (Stage 1)**: Trains the classification head on top of frozen ImageNet-pretrained `EfficientNetB0`.
6. **Section 6 (Stage 2)**: Fine-tunes the top 30 layers of `EfficientNetB0` at a low learning rate (`1e-5`) with BatchNorm layers kept frozen for small-dataset stability.
7. **Section 7**: Evaluates honestly on the held-out IDRiD test set and generates:
   - Accuracy, Precision, Recall, F1-score (per class, macro, weighted)
   - Quadratic Weighted Kappa (QWK)
   - Confusion Matrix (`confusion_matrix.png`)
   - One-vs-Rest ROC-AUC curves (`roc_curves.png`)
   - Training & Validation accuracy/loss curves (`training_curves.png`)
8. **Section 8**: Converts the best checkpoint to **ONNX** (`eyelens_dr_efficientnetb0.onnx`), verifies that ONNX Runtime matches Keras output (`max_diff < 1e-3`), writes `model_spec.json` and `evaluation_metrics.json`, and downloads `eyelens_phase4_artifacts.zip`.

## 4. Place the downloaded files for Phase 5
Unzip `eyelens_phase4_artifacts.zip` and copy the files into your local project:
- `eyelens_dr_efficientnetb0.onnx` → `eyelens-ai/ml/model/eyelens_dr_efficientnetb0.onnx` (git-ignored automatically)
- `model_spec.json` → `eyelens-ai/ml/model/model_spec.json`
- `evaluation_metrics.json` → `eyelens-ai/ml/model/evaluation_metrics.json`

> **Academic honesty reminder:** IDRiD is a small dataset (~516 images). Whatever real test metrics Colab produces are the exact metrics we will display on the Model Performance page in Phase 5 — never inflate or fabricate results.
