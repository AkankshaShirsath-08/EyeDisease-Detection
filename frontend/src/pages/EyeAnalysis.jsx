
import { useEffect, useRef, useState } from "react";
import {
  Upload,
  Image as ImageIcon,
  X,
  ScanEye,
  ArrowLeft,
  Info,
  Camera,
  Video,
  RefreshCw,
  CheckCircle,
  Brain,
  Eye,
  Lightbulb,
  Activity,
  ShieldAlert
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";
import { uploadAnalysis } from "../services/api";

// Educational information for the four trained categories
const diseaseInformation = {
  "Cataract": {
    about:
      "Cataract is a condition in which the natural lens of the eye becomes cloudy. This can affect the clarity of vision.",
    symptoms: [
      "Blurred or cloudy vision",
      "Difficulty seeing at night",
      "Sensitivity to bright light",
      "Faded or less vivid colours"
    ],
    nextStep:
      "Consult an ophthalmologist for a comprehensive eye examination."
  },

  "Diabetic Retinopathy": {
    about:
      "Diabetic Retinopathy is an eye condition associated with diabetes that affects the blood vessels of the retina.",
    symptoms: [
      "Blurred or fluctuating vision",
      "Dark spots or floaters",
      "Difficulty seeing clearly"
    ],
    nextStep:
      "Consult an ophthalmologist and follow recommended diabetic eye screening."
  },

  "Glaucoma": {
    about:
      "Glaucoma refers to a group of eye conditions that damage the optic nerve. Early stages may not cause noticeable symptoms.",
    symptoms: [
      "Peripheral vision changes",
      "Difficulty noticing objects at the sides",
      "Vision loss in advanced stages"
    ],
    nextStep:
      "Consult an ophthalmologist for optic nerve, eye pressure and visual field evaluation."
  },

  "Normal": {
    about:
      "The AI model did not identify a strong pattern belonging to the other trained categories in this image.",
    symptoms: [
      "This prediction does not establish that the eye is healthy.",
      "Some eye conditions may not be visible in a fundus image."
    ],
    nextStep:
      "Continue routine eye examinations and consult an ophthalmologist if you have symptoms."
  }
};

export default function EyeAnalysis() {
  const location = useLocation();

  // Selected patient received from Doctor Patient Details
  const selectedPatient = location.state;

  const patientId = selectedPatient?.patientId;
  const patientName = selectedPatient?.patientName;

  const [activeTab, setActiveTab] = useState("upload");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const previewUrlRef = useRef("");

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop());

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
  };

  const clearPreviewUrl = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }
  };

  const openCamera = async () => {
    setError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        "Camera access is not supported. Open this app on localhost or HTTPS."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraActive(true);
      setCaptured(false);

    } catch (err) {
      setError(
        err.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access."
          : "Unable to access camera. Please check your camera connection."
      );
    }
  };

  const saveImage = (file) => {
    clearPreviewUrl();

    const newPreview = URL.createObjectURL(file);
    previewUrlRef.current = newPreview;

    setImage(file);
    setPreview(newPreview);
    setError("");
    setResult(null);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Please select a JPG or PNG image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    stopCamera();
    setCaptured(false);
    saveImage(file);
    event.target.value = "";
  };

  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !video.videoWidth) {
      setError("Camera is not ready. Please try again.");
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (!blob) {
        setError("Unable to capture image. Please try again.");
        return;
      }

      if (blob.size > 5 * 1024 * 1024) {
        setError("Captured image exceeds 5 MB.");
        return;
      }

      const file = new File(
        [blob],
        `eye-capture-${Date.now()}.jpg`,
        { type: "image/jpeg" }
      );

      saveImage(file);
      setCaptured(true);
      stopCamera();

    }, "image/jpeg", 0.92);
  };

  const removeImage = () => {
    clearPreviewUrl();

    setImage(null);
    setPreview("");
    setError("");
    setCaptured(false);
    setResult(null);
  };

  const changeTab = (tab) => {
    stopCamera();
    removeImage();
    setError("");
    setActiveTab(tab);
  };

  // Analyze selected patient's retinal image
  const handleAnalyze = async () => {
    if (!patientId) {
      setError("Please select a patient before analysis.");
      return;
    }

    if (!image) {
      setError("Please upload or capture an image first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const data = await uploadAnalysis(image, patientId);

      if (!data.gradcam?.heatmap || !data.gradcam?.overlay) {
        throw new Error("Grad-CAM images were not received from backend.");
      }

      setResult(data);

    } catch (err) {
      console.error("Analysis error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Analysis failed. Please check backend connection and try again."
      );

    } finally {
      setLoading(false);
    }
  };

  const information = result
    ? diseaseInformation[result.predicted_class]
    : null;

  return (
    <div className="main">
      <div className="analysis-page">

        {/* PAGE HEADER */}

        <header className="analysis-header">
          <Link
            to={
              patientId
                ? `/doctor-patients/${patientId}`
                : "/doctor-patients"
            }
            className="back-link"
          >
            <ArrowLeft size={17} />
            Back to Patient Details
          </Link>

          <h1>Eye Analysis</h1>

          <p>
            Upload a retinal fundus image and explore AI-powered
            eye screening with Explainable AI.
          </p>

          {/* SELECTED PATIENT INFORMATION */}

          {patientId ? (
            <div className="selected-patient-banner">
              <CheckCircle size={18} />

              <span>
                Analyzing Patient:{" "}
                <strong>{patientName || "Selected Patient"}</strong>
                {" "}(ID: {patientId})
              </span>
            </div>
          ) : (
            <div className="analysis-error">
              Please select a patient from Patient Management first.
              {" "}
              <Link to="/doctor-patients">
                Go to Patient Management
              </Link>
            </div>
          )}
        </header>

        {/* INFORMATION BANNER */}

        

        {/* IMAGE SOURCE SELECTION */}

        <section className="source-selection">

          <button
            type="button"
            className={`source-option ${
              activeTab === "upload" ? "selected" : ""
            }`}
            onClick={() => changeTab("upload")}
          >
            <div className="source-icon">
              <Upload size={25} />
            </div>

            <div>
              <h3>Upload Image</h3>
              <p>Select an existing image from your device.</p>
            </div>

            {activeTab === "upload" && (
              <CheckCircle className="source-check" />
            )}
          </button>

          <button
            type="button"
            className={`source-option ${
              activeTab === "camera" ? "selected" : ""
            }`}
            onClick={() => changeTab("camera")}
          >
            <div className="source-icon">
              <Camera size={25} />
            </div>

            <div>
              <h3>Live Camera</h3>
              <p>Capture an image using a connected camera.</p>
            </div>

            {activeTab === "camera" && (
              <CheckCircle className="source-check" />
            )}
          </button>

        </section>

        {/* UPLOAD IMAGE */}

        {activeTab === "upload" && (
          <section className="upload-card">

            <div className="upload-heading">
              <div className="upload-heading-icon">
                <ImageIcon size={25} />
              </div>

              <div>
                <h2>Upload Retinal Image</h2>
                <p>Select an image from your device.</p>
              </div>
            </div>

            {!preview ? (
              <label className="upload-dropzone">

                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={handleImageChange}
                  hidden
                />

                <div className="upload-icon">
                  <Upload size={32} />
                </div>

                <h3>Click to upload your eye image</h3>

                <p>
                  Choose a retinal fundus image from your device.
                </p>

                <span>JPG / PNG · Maximum 5 MB</span>

              </label>
            ) : (
              <ImagePreview
                preview={preview}
                image={image}
                removeImage={removeImage}
                captured={false}
              />
            )}

          </section>
        )}

        {/* CAMERA CAPTURE */}

        {activeTab === "camera" && (
          <section className="upload-card">

            <div className="upload-heading">
              <div className="upload-heading-icon">
                <Video size={25} />
              </div>

              <div>
                <h2>Live Camera Capture</h2>
                <p>Connect a suitable retinal imaging camera.</p>
              </div>
            </div>

            {!preview && (
              <div className="camera-container">

                <div className="camera-screen">

                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={
                      cameraActive
                        ? "camera-video"
                        : "camera-video hidden"
                    }
                  />

                  {!cameraActive && (
                    <div className="camera-placeholder">
                      <Camera size={48} />
                      <h3>Camera Preview</h3>
                      <p>
                        Start your camera to see the live preview.
                      </p>
                    </div>
                  )}

                </div>

                <div className="camera-controls">

                  {!cameraActive ? (
                    <button
                      className="camera-button"
                      onClick={openCamera}
                    >
                      <Camera size={18} />
                      Start Camera
                    </button>
                  ) : (
                    <>
                      <button
                        className="capture-button"
                        onClick={captureImage}
                      >
                        <ScanEye size={18} />
                        Capture Image
                      </button>

                      <button
                        className="stop-camera-button"
                        onClick={stopCamera}
                      >
                        <X size={17} />
                        Stop Camera
                      </button>
                    </>
                  )}

                </div>

                <canvas ref={canvasRef} hidden />

              </div>
            )}

            {preview && (
              <ImagePreview
                preview={preview}
                image={image}
                removeImage={removeImage}
                captured={captured}
              />
            )}

          </section>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <p className="analysis-error">
            {error}
          </p>
        )}

        {/* ANALYZE BUTTON */}

        {image && (
          <div className="analysis-submit-card">

            <div>
              <CheckCircle size={20} />
              <span>Image ready for analysis</span>
            </div>

            <button
              className="analyze-button"
              onClick={handleAnalyze}
              disabled={loading || !patientId}
            >
              {loading ? (
                <>
                  <RefreshCw size={18} className="spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <ScanEye size={18} />
                  Start AI Analysis
                </>
              )}
            </button>

          </div>
        )}

        {/* AI RESULTS */}

        {result && (
          <section className="analysis-result">

            <div className="result-heading">
              <CheckCircle size={24} />

              <div>
                <h2>AI Screening Results</h2>
                <p>Analysis completed successfully.</p>
                <p>
                  Patient: <strong>{patientName || "Selected Patient"}</strong>
                </p>
                <p>
                  Analysis ID: <strong>{result.analysis_id}</strong>
                </p>
              </div>
            </div>

            {/* ORIGINAL IMAGE */}

            <div className="original-image-section">
              <h3>
                <Eye size={20} />
                Original Retinal Image
              </h3>

              <img
                src={preview}
                alt="Original uploaded retinal fundus image"
                className="result-original-image"
              />
            </div>

            {/* PREDICTION */}

            <div className="result-summary">
              <h3>Predicted Category</h3>

              <h2>{result.predicted_class}</h2>

              <p>
                Model Confidence: <strong>{result.confidence}%</strong>
              </p>

              <span className="prediction-note">
                This is an AI-generated screening prediction,
                not a confirmed medical diagnosis.
              </span>
            </div>

            {/* CLASS SCORES */}

            <div className="result-scores">
              <h3>Class-wise Prediction Scores</h3>

              <p className="section-description">
                Scores produced by the trained EfficientNetB0 model.
              </p>

              {Object.entries(result.scores || {}).map(
                ([name, score]) => (
                  <div className="score-row" key={name}>

                    <div className="score-label">
                      <span>{name}</span>
                      <strong>{score}%</strong>
                    </div>

                    <div className="score-track">
                      <div
                        className="score-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, Number(score) || 0)
                          )}%`
                        }}
                      />
                    </div>

                  </div>
                )
              )}
            </div>

            {/* GRAD-CAM */}

            <div className="gradcam-section">

              <div className="xai-heading">
                <Brain size={24} />

                <div>
                  <h3>Explainable AI – Grad-CAM Analysis</h3>
                  <p>
                    Understand which image regions influenced
                    the model's prediction.
                  </p>
                </div>
              </div>

              <div className="gradcam-results">

                <div className="gradcam-card">
                  <h4>1. Grad-CAM Heatmap</h4>

                  <img
                    src={`data:image/png;base64,${result.gradcam.heatmap}`}
                    alt="Grad-CAM heatmap"
                  />

                  <p>
                    A visual map of image regions that influenced
                    the selected prediction.
                  </p>
                </div>

                <div className="gradcam-card">
                  <h4>2. Grad-CAM Overlay</h4>

                  <img
                    src={`data:image/png;base64,${result.gradcam.overlay}`}
                    alt="Grad-CAM overlay"
                  />

                  <p>
                    The heatmap combined with the original image
                    to make highlighted regions easier to locate.
                  </p>
                </div>

              </div>

              {/* HEATMAP INTERPRETATION */}

              <div className="xai-explanation">

                <h4>
                  <Lightbulb size={19} />
                  How to Understand the Heatmap
                </h4>

                <ul>
                  <li>
                    Red and yellow regions indicate relatively
                    higher importance in the Grad-CAM visualization.
                  </li>

                  <li>
                    Blue regions indicate relatively lower importance.
                  </li>

                  <li>
                    Highlighted regions show model attention,
                    not confirmed disease locations.
                  </li>
                </ul>

              </div>

              {/* PREDICTION EXPLANATION */}

              <div className="prediction-explanation">

                <h4>Why Did AI Make This Prediction?</h4>

                <p>
                  The EfficientNetB0 model processed the uploaded
                  retinal image and calculated scores for its four
                  trained categories.{" "}
                  <strong>{result.predicted_class}</strong>
                  {" "}received the highest score of{" "}
                  <strong>{result.confidence}%</strong>, so it was
                  selected as the predicted category.
                </p>

                <p>
                  Grad-CAM uses the model's feature activations
                  and gradients to highlight image regions that
                  influenced this selected prediction. It does not
                  establish the clinical reason for the prediction.
                </p>

              </div>

            </div>

            {/* DISEASE INFORMATION */}

            {information && (
              <div className="disease-explanation">

                <div className="disease-heading">
                  <Activity size={23} />

                  <div>
                    <h3>Understanding Your Result</h3>
                    <p>
                      Educational information about the predicted category.
                    </p>
                  </div>
                </div>

                <div className="explanation-card">

                  <h4>{result.predicted_class}</h4>

                  <h5>About the Condition</h5>
                  <p>{information.about}</p>

                  <h5>Common Signs and Symptoms</h5>

                  <ul>
                    {information.symptoms.map((symptom, index) => (
                      <li key={index}>{symptom}</li>
                    ))}
                  </ul>

                  <h5>Recommended Next Step</h5>
                  <p>{information.nextStep}</p>

                </div>

              </div>
            )}

            {/* MEDICAL DISCLAIMER */}

            <div className="result-disclaimer">

              <ShieldAlert size={22} />

              

            </div>

            {/* ANALYZE ANOTHER IMAGE */}

            <button
              className="analyze-button analyze-again-button"
              onClick={() => {
                removeImage();
                setError("");
                window.scrollTo({
                  top: 0,
                  behavior: "smooth"
                });
              }}
            >
              <RefreshCw size={18} />
              Analyze Another Image
            </button>

          </section>
        )}

       

      </div>
    </div>
  );
}

// IMAGE PREVIEW COMPONENT

function ImagePreview({
  preview,
  image,
  removeImage,
  captured
}) {
  return (
    <div className="image-preview-container">

      <div className="preview-top">

        <div>
          <ImageIcon size={19} />
          <span>
            {captured ? "Captured Image" : "Image Preview"}
          </span>
        </div>

        <button
          type="button"
          className="remove-image"
          onClick={removeImage}
        >
          <X size={17} />
          Remove
        </button>

      </div>

      <img
        src={preview}
        alt="Selected retinal image preview"
        className="retinal-preview"
      />

      <p className="selected-file">
        {image?.name}
      </p>

      {captured && (
        <p className="capture-success">
          <CheckCircle size={15} />
          Image captured successfully.
        </p>
      )}

    </div>
  );
}



