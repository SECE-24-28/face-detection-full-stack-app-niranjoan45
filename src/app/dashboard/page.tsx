"use client";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import * as faceapi from "face-api.js";

export default function DashboardPage() {
  const { email, logout } = useAuth();
  const router = useRouter();
  const [imageUrl, setImageUrl] = useState("");
  const [inputUrl, setInputUrl] = useState("");
  const [detecting, setDetecting] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [status, setStatus] = useState("");
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!localStorage.getItem("token")) router.push("/login");
  }, [router]);

  useEffect(() => {
    faceapi.nets.tinyFaceDetector.loadFromUri("/models").then(() => setModelsLoaded(true));
  }, []);

  const detectFace = async () => {
    if (!imageUrl || !imgRef.current || !canvasRef.current) return;
    setDetecting(true);
    setStatus("");

    const img = imgRef.current;
    const canvas = canvasRef.current;

    const detections = await faceapi.detectAllFaces(img, new faceapi.TinyFaceDetectorOptions());

    const dims = { width: img.clientWidth, height: img.clientHeight };
    canvas.width = dims.width;
    canvas.height = dims.height;

    const resized = faceapi.resizeResults(detections, dims);
    faceapi.draw.drawDetections(canvas, resized);

    setStatus(detections.length > 0 ? `${detections.length} face(s) detected` : "No faces detected");
    setDetecting(false);
  };

  const handleDetect = () => {
    // clear previous canvas, set image, then detect after image loads
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setStatus("");
    setImageUrl(inputUrl);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 bg-gray-900 border-b border-gray-800">
        <span className="text-xl font-bold text-blue-400">FaceDetect</span>
        <div className="flex items-center gap-4">
          {email && <span className="text-sm text-gray-300">{email}</span>}
          <button
            onClick={() => { logout(); router.push("/login"); }}
            className="text-sm px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main */}
      <main className="max-w-2xl mx-auto mt-16 px-4 flex flex-col items-center gap-6">
        <h1 className="text-3xl font-bold">Face Detection</h1>

        <input
          type="text"
          placeholder="Paste an image URL here..."
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:border-blue-500"
        />

        <button
          onClick={handleDetect}
          disabled={!inputUrl || !modelsLoaded}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition disabled:opacity-50"
        >
          {modelsLoaded ? "Detect Face" : "Loading models..."}
        </button>

        {status && (
          <p className={`text-sm font-medium ${status.includes("No") ? "text-yellow-400" : "text-green-400"}`}>
            {status}
          </p>
        )}

        {imageUrl && (
          <div className="relative mt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={imageUrl}
              alt="Face detection target"
              crossOrigin="anonymous"
              onLoad={detectFace}
              className="max-w-full rounded-lg"
              style={{ display: "block" }}
            />
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 pointer-events-none"
            />
            {detecting && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                <span className="text-white font-semibold">Detecting...</span>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
