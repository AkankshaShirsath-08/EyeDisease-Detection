
from pathlib import Path

import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import models

from PIL import Image, ImageOps


# Model configuration
BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "models" / "eyeinsight_stage2_best.pth"

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

IMAGE_SIZE = 224

MEAN = [0.485, 0.456, 0.406]
STD = [0.229, 0.224, 0.225]

DISPLAY_NAMES = {
    "Cataract": "Cataract",
    "Diabetic_Retinopathy": "Diabetic Retinopathy",
    "Glaucoma": "Glaucoma",
    "Normal": "Normal"
}

# Load checkpoint
checkpoint = torch.load(
    MODEL_PATH,
    map_location=DEVICE,
    weights_only=False
)

CLASS_TO_IDX = checkpoint["class_to_idx"]

IDX_TO_CLASS = {
    index: name
    for name, index in CLASS_TO_IDX.items()
}

# Create exact EfficientNetB0 architecture
model = models.efficientnet_b0(weights=None)

num_features = model.classifier[1].in_features

model.classifier[1] = nn.Linear(num_features, len(CLASS_TO_IDX))

model.load_state_dict(checkpoint["model_state_dict"])

model = model.to(DEVICE)
model.eval()


def preprocess_image(image: Image.Image):

    image = image.convert("RGB")

    # Same aspect-preserving square padding as training
    image = ImageOps.pad(
        image,
        (IMAGE_SIZE, IMAGE_SIZE),
        method=Image.Resampling.BICUBIC,
        color=(0, 0, 0),
        centering=(0.5, 0.5)
    )

    image_tensor = torch.from_numpy(
        __import__("numpy").array(image).copy()
    ).permute(2, 0, 1).float() / 255.0

    mean = torch.tensor(MEAN).view(3, 1, 1)
    std = torch.tensor(STD).view(3, 1, 1)

    image_tensor = (image_tensor - mean) / std

    return image_tensor.unsqueeze(0).to(DEVICE)


def predict_image(image: Image.Image):

    input_tensor = preprocess_image(image)

    with torch.no_grad():

        outputs = model(input_tensor)

        probabilities = F.softmax(outputs, dim=1)[0]

        predicted_index = int(probabilities.argmax().item())

        predicted_class = IDX_TO_CLASS[predicted_index]

        confidence = float(probabilities[predicted_index].item())

    scores = {
        DISPLAY_NAMES[IDX_TO_CLASS[index]]:
        round(float(probabilities[index].item()) * 100, 2)
        for index in range(len(IDX_TO_CLASS))
    }

    return {
        "predicted_class": DISPLAY_NAMES[predicted_class],
        "confidence": round(confidence * 100, 2),
        "scores": scores,
        "demo": False,
        "message": "Prediction generated using the trained EfficientNetB0 model."
    }
