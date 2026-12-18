# EyeInsight AI — Project Scope

## Roles
- User/Patient: upload fundus image, view screening output, select English or Hindi disease education, view own history and download a report (history/PDF require database implementation).
- Admin: monitor users, analyses, dataset, model version, evaluation metrics and system health (database/authentication/metrics are not wired in this starter).

## Four planned classes
Cataract, Diabetic Retinopathy, Glaucoma, Normal. Confirm that the selected dataset genuinely supports each class and inspect its label quality before training.

## Suggested implementation sequence
1. Dataset audit and cleaning.
2. Patient-aware or leakage-safe split; document limitations if patient IDs are unavailable.
3. Train model and report per-class precision, recall, F1, confusion matrix and test-set results.
4. Implement model inference and preprocessing.
5. Implement Grad-CAM for the trained architecture; validate explanations.
6. Add secure authentication, database, user-owned scan history and PDF reports.
7. Add admin authorization and audit logs.

## Safety
This is an academic screening prototype, not a medical device. Do not present AI scores as clinical probabilities or Grad-CAM as proof of pathology. Clinical content must be reviewed by an eye-care professional.
