import { useState } from "react";

function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const handleUpload = () => {
    if (!file) {
      setMessage("Please select a resume file");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    fetch("http://localhost:5000/upload-resume", {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then(() => {
        setMessage("Resume uploaded successfully ✅");
      })
      .catch(() => {
        setMessage("Upload failed ❌");
      });
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <h3>Upload Resume</h3>

      <input
        type="file"
        accept=".pdf,.txt"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br /><br />

      <button onClick={handleUpload}>Upload</button>

      {message && <p>{message}</p>}
    </div>
  );
}

export default ResumeUpload;
