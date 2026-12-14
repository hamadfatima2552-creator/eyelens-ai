import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

test("gitignore protects secrets and large ML artifacts", () => {
  const gitignore = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8");
  assert.match(gitignore, /\.env\.\*/);
  assert.match(gitignore, /!\.env\.example/);
  assert.match(gitignore, /ml\/model\/\*\.onnx/);
  assert.match(gitignore, /ml\/model\/\*\.keras/);
});

test(".env.example contains placeholders only (no real Atlas credentials)", () => {
  const example = fs.readFileSync(path.join(ROOT, ".env.example"), "utf8");
  assert.match(example, /<username>:<password>/);
  assert.match(example, /AUTH_SECRET=replace-with/);
});

test("model_spec.json matches EfficientNetB0 5-class IDRiD specification", () => {
  const specPath = path.join(ROOT, "ml", "model", "model_spec.json");
  assert.ok(fs.existsSync(specPath), "model_spec.json should exist");
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  assert.deepEqual(spec.inputShape, [1, 224, 224, 3]);
  assert.equal(spec.numClasses, 5);
  assert.equal(spec.classNames.length, 5);
  assert.equal(spec.dtype, "float32");
  assert.equal(spec.colorSpace, "RGB");
  assert.ok(spec.lowConfidenceThreshold >= 0.5 && spec.lowConfidenceThreshold <= 0.7);
});

test("evaluation_metrics.json contains verified test metrics and 5x5 confusion matrix", () => {
  const metricsPath = path.join(ROOT, "ml", "model", "evaluation_metrics.json");
  assert.ok(fs.existsSync(metricsPath), "evaluation_metrics.json should exist");
  const m = JSON.parse(fs.readFileSync(metricsPath, "utf8"));
  assert.equal(m.testMetrics.confusionMatrix.length, 5);
  const totalTest = m.testMetrics.confusionMatrix.flat().reduce((a, b) => a + b, 0);
  assert.equal(totalTest, 103, "Official IDRiD test set has 103 images");
  assert.ok(m.testMetrics.accuracy > 0 && m.testMetrics.accuracy <= 1);
  assert.ok(typeof m.testMetrics.quadraticWeightedKappa === "number");
});

test("all 5 exported Colab evaluation PNG figures exist in public/images/model-evaluation", () => {
  const dir = path.join(ROOT, "public", "images", "model-evaluation");
  const expected = [
    "confusion_matrix.png",
    "dataset_distribution.png",
    "roc_curves.png",
    "sample_predictions.png",
    "training_curves.png",
  ];
  for (const file of expected) {
    const fp = path.join(dir, file);
    assert.ok(fs.existsSync(fp), `Missing exported figure: ${file}`);
    assert.ok(fs.statSync(fp).size > 1000, `Figure appears empty: ${file}`);
  }
});
