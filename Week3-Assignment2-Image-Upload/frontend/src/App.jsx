
import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Select image and show preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setUploadedImage(null);
      setMessage("");
    }
  };

  // Upload image to backend
  const handleUpload = async () => {
    if (!image) {
      setMessage("Please select an image first!");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5001/api/upload",
        formData
      );

      setUploadedImage(response.data.imageUrl);
      setMessage("Image uploaded successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Image upload failed!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="upload-card">
        <h1>Image Upload App</h1>
        <p className="subtitle">
          Select an image, preview it and upload it.
        </p>

        <label htmlFor="imageInput" className="upload-area">
          {preview ? (
            <img src={preview} alt="Selected preview" />
          ) : (
            <>
              <span className="upload-icon">📷</span>
              <h3>Choose an Image</h3>
              <p>Click here to select an image</p>
            </>
          )}
        </label>

        <input
          id="imageInput"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />

        <button onClick={handleUpload} disabled={loading}>
          {loading ? "Uploading..." : "Upload Image"}
        </button>

        {message && <p className="message">{message}</p>}

        {uploadedImage && (
          <div className="uploaded-section">
            <h2>Uploaded Image</h2>
            <img
              src={uploadedImage}
              alt="Uploaded"
              className="uploaded-image"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
