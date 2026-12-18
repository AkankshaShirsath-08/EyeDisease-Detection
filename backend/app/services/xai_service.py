
import torch
import torch.nn.functional as F
import numpy as np

from PIL import Image, ImageOps

from app.services.model_service import (
    model,
    DEVICE,
    preprocess_image,
    IDX_TO_CLASS,
    DISPLAY_NAMES
)


def generate_gradcam(image: Image.Image):

    model.eval()

    input_tensor = preprocess_image(image)

    activations = []
    gradients = []

    target_layer = model.features[-1]

    def forward_hook(module, inputs, output):
        activations.append(output)

        output.register_hook(
            lambda grad: gradients.append(grad)
        )

    handle = target_layer.register_forward_hook(forward_hook)

    try:
        model.zero_grad(set_to_none=True)

        with torch.enable_grad():

            outputs = model(input_tensor)

            probabilities = torch.softmax(outputs, dim=1)[0]

            predicted_index = int(
                probabilities.argmax().item()
            )

            confidence = float(
                probabilities[predicted_index].item()
            )

            outputs[0, predicted_index].backward()

        activation = activations[0]
        gradient = gradients[0]

        weights = gradient.mean(
            dim=(2, 3),
            keepdim=True
        )

        cam = (weights * activation).sum(
            dim=1,
            keepdim=True
        )

        cam = F.relu(cam)

        cam = F.interpolate(
            cam,
            size=(224, 224),
            mode="bilinear",
            align_corners=False
        )

        cam = cam.squeeze().detach().cpu().numpy()

        cam = cam - cam.min()
        cam = cam / (cam.max() + 1e-8)

        # Match training preprocessing
        original = ImageOps.pad(
            image.convert("RGB"),
            (224, 224),
            method=Image.Resampling.BICUBIC,
            color=(0, 0, 0),
            centering=(0.5, 0.5)
        )

        # Create colored heatmap using PIL
        grayscale = Image.fromarray(
            (cam * 255).astype(np.uint8)
        )

        heatmap = ImageOps.colorize(
            grayscale,
            black="#000080",
            white="#ff0000"
        )

        overlay = Image.blend(
            original,
            heatmap,
            alpha=0.4
        )

        predicted_class = IDX_TO_CLASS[predicted_index]

        return {
            "predicted_class": DISPLAY_NAMES[predicted_class],
            "confidence": round(confidence * 100, 2),
            "heatmap": heatmap,
            "overlay": overlay
        }

    finally:
        handle.remove()


def gradcam_status():

    return {
        "available": True,
        "status": "ready",
        "model": "EfficientNetB0",
        "message": "Grad-CAM service is initialized."
    }
