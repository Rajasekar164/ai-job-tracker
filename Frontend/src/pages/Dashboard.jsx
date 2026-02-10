import { useState } from "react";
import "./Dashboard.css";

function Dashboard() {
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleResumeUpload = async (e) => {
    e.preventDefault();

    const file = e.target.resume.files[0];
    if (!file) {
      alert("Please select a resume");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);

      // Upload resume
      await fetch("http://localhost:5000/upload-resume", {
        method: "POST",
        body: formData,
      });

      // Fetch matched jobs
      const res = await fetch("http://localhost:5000/jobs-with-match");
      const data = await res.json();

      setJobs(data);
      setResumeUploaded(true);
    } catch (err) {
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 🟡 STEP 1: Upload Resume UI
  if (!resumeUploaded) {
    return (
      <div className="dashboard-container">
        <h2 className="dashboard-title">Upload Resume</h2>

        <form onSubmit={handleResumeUpload}>
          <input type="file" name="resume" accept=".txt,.pdf" />
          <br /><br />
          <button className="apply-btn" type="submit">
            {loading ? "Uploading..." : "Upload Resume"}
          </button>
        </form>
      </div>
    );
  }

  // 🟢 STEP 2: Job Feed UI
  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Job Feed</h2>

      {jobs.map((job) => {
        const scoreClass =
          job.matchScore >= 50 ? "match-good" : "match-medium";

        return (
          <div key={job.id} className="job-card">
            <div className="job-header">
              <div className="job-title">{job.title}</div>
              <div className={`match-badge ${scoreClass}`}>
                {job.matchScore}% Match
              </div>
            </div>

            <div className="job-meta">
              <strong>Company:</strong> {job.company} &nbsp;|&nbsp;
              <strong>Location:</strong> {job.location}
            </div>

            <div className="job-desc">{job.description}</div>

            <div className="match-reason">{job.matchReason}</div>

            <button className="apply-btn">Apply</button>
          </div>
        );
      })}
    </div>
  );
}

export default Dashboard;
