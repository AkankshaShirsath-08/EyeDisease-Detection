# EyeInsight AI — Starter Project

A role-based academic prototype for retinal fundus image screening with English/Hindi explanations.

## Included
- React + Vite frontend with User and Admin views
- Image upload and preview
- English/Hindi disease-theory switch
- FastAPI backend with image validation and prediction API contract
- Demo prediction response and clearly marked Grad-CAM placeholder
- Disease education content for Cataract, Diabetic Retinopathy, Glaucoma and Normal

## Important status
This ZIP is a runnable starter, **not a clinically validated diagnostic system**. The prediction endpoint currently returns a DEMO result. No trained weights or dataset are included. The Grad-CAM endpoint returns a placeholder until a compatible trained CNN model and weights are integrated. Do not use for medical decisions.

## Run backend (Python 3.10+)
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API docs: http://127.0.0.1:8000/docs

## Run frontend (Node 18+)
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL shown by Vite (normally http://localhost:5173).

## Next steps to make predictions real
1. Finalize and audit the dataset; document provenance and patient-level grouping.
2. Train and evaluate a model with leakage-safe train/validation/test splits.
3. Save model weights and preprocessing configuration.
4. Replace `backend/app/services/model_service.py` demo prediction with actual inference.
5. Implement Grad-CAM for the exact trained model architecture in `xai_service.py`.
6. Add database-backed authentication, user ownership, analysis history and PDF reports before deployment.

## Medical limitations
A fundus image is not a substitute for a comprehensive eye examination. Glaucoma assessment may require eye-pressure measurement, optic-nerve examination, visual-field testing and other clinical tests. Grad-CAM indicates image regions that influenced a model score; it does not prove a lesion or diagnosis. Educational disease text is general information and should be reviewed by a qualified eye-care professional before use.
