export const APP_NAME = "EyeLens AI";

export const NAV_LINKS = [
  { href: "/#about", label: "About DR" },
  { href: "/#grades", label: "Severity grades" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/model-performance", label: "Model" },
  { href: "/#safety", label: "Safety" },
] as const;

/**
 * Educational descriptions of the five International Clinical Diabetic
 * Retinopathy severity grades. These are static reference text, NOT predictions.
 */
export const DR_GRADES = [
  {
    grade: 0,
    name: "No Diabetic Retinopathy",
    description:
      "No visible signs of diabetic retinopathy in the retinal image. Regular diabetic eye screening is still recommended.",
  },
  {
    grade: 1,
    name: "Mild Non-Proliferative DR",
    description:
      "Only microaneurysms (tiny swellings in retinal blood vessels) are present. Often monitored with good blood sugar control.",
  },
  {
    grade: 2,
    name: "Moderate Non-Proliferative DR",
    description:
      "More than just microaneurysms, but less than severe: may include haemorrhages, exudates and cotton-wool spots.",
  },
  {
    grade: 3,
    name: "Severe Non-Proliferative DR",
    description:
      "Extensive haemorrhages or vessel abnormalities in several retinal regions, with a high risk of progressing to proliferative disease.",
  },
  {
    grade: 4,
    name: "Proliferative DR",
    description:
      "Advanced stage with growth of new, fragile blood vessels. Can cause serious vision loss and needs urgent specialist care.",
  },
] as const;

export const DISCLAIMER_SHORT =
  "EyeLens AI is an educational research prototype. It is not a clinically validated medical device and must not be used for diagnosis or treatment decisions.";
