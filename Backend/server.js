import Fastify from "fastify";
import cors from "@fastify/cors";
import dotenv from "dotenv";
import multipart from "@fastify/multipart";
import { getJobMatch } from "./ai/jobMatcher.js";

dotenv.config();

const fastify = Fastify({ logger: true });

// ✅ Register plugins
await fastify.register(cors, { origin: true });
await fastify.register(multipart);

// ==============================
// BASIC CHECK
// ==============================
fastify.get("/", async () => {
  return { message: "Backend is running 🚀" };
});

// ==============================
// JOBS API
// ==============================
const jobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "Tech Corp",
    location: "Remote",
    description: "React, JavaScript, HTML, CSS",
  },
  {
    id: 2,
    title: "Backend Developer",
    company: "Code Labs",
    location: "Bangalore",
    description: "Node.js, APIs, Databases",
  },
];

fastify.get("/jobs", async () => {
  return jobs;
});

// ==============================
// RESUME UPLOAD
// ==============================
let resumeText = "";

fastify.post("/upload-resume", async (req, reply) => {
  const data = await req.file();

  if (!data) {
    return reply.code(400).send({ message: "No file uploaded" });
  }

  const chunks = [];
  for await (const chunk of data.file) {
    chunks.push(chunk);
  }

  const buffer = Buffer.concat(chunks);
  resumeText = buffer.toString("utf-8");

  console.log("Resume uploaded (first 100 chars):");
  console.log(resumeText.substring(0, 100));

  return { message: "Resume uploaded successfully" };
});

// ==============================
// AI JOB MATCHING (LANGCHAIN)
// ==============================
fastify.get("/jobs-with-match", async () => {
  if (!resumeText) {
    return { error: "Resume not uploaded yet" };
  }

  const results = [];

  for (const job of jobs) {
    const match = await getJobMatch(resumeText, job.description);

    results.push({
      ...job,
      matchScore: match.score,
      matchReason: match.reason,
    });
  }

  return results;
});

// ==============================
// START SERVER
// ==============================
const start = async () => {
  try {
    await fastify.listen({ port: 5000, host: "0.0.0.0" });
    console.log("Server running on http://localhost:5000");
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
