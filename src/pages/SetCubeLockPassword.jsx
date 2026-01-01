import React, { useState } from "react";
import CubeLockAuth from "../components/Auth/CubeLockAuth"; // Reusing the component for input

export default function SetCubeLockPassword() {
  const [newSequence1, setNewSequence1] = useState([]);
  const [newSequence2, setNewSequence2] = useState([]);
  const [status, setStatus] = useState("");
  const [email, setEmail] = useState("");

  const handleSequence1Change = (sequence) => {
    setNewSequence1(sequence);
  };

  const handleSequence2Change = (sequence) => {
    setNewSequence2(sequence);
  };

  const handleSubmitSet = async () => {
    if (!email) {
      setStatus("⚠️ Please enter your email.");
      return;
    }
    if (newSequence1.length === 0 || newSequence2.length === 0) {
      setStatus("⚠️ Please enter both new password sequences.");
      return;
    }
    if (newSequence1.length < 3 || newSequence2.length < 3) {
      setStatus("⚠️ Password too short! Remove at least 3 cubes.");
      return;
    }
    if (JSON.stringify(newSequence1) !== JSON.stringify(newSequence2)) {
      setStatus("❌ New password sequences do not match.");
      return;
    }

    try {
      const response = await fetch("http://localhost:3001/auth/set-cube-pattern", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, cube_face_pattern: newSequence1 }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus(`✅ ${data.message}`);
      } else {
        setStatus(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      setStatus(`❌ Network error: ${error.message}`);
    }
  };

  const getStatusStyle = () => {
    if (status.includes("✅")) return "#10b981";
    if (status.includes("❌")) return "#ef4444";
    return "#64748b";
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      padding: "40px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      color: "#f1f5f9"
    }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto"
      }}>
        <h1 style={{
          fontSize: "2.5em",
          fontWeight: "700",
          marginBottom: "20px",
          textAlign: "center"
        }}>
          Set Cube Password
        </h1>
        <p style={{ textAlign: "center", color: "#94a3b8", marginBottom: "40px" }}>
          Enter your email and define your new cube password sequence twice.
        </p>

        <div style={{ marginBottom: "20px", textAlign: "center" }}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              padding: "10px 15px",
              borderRadius: "8px",
              border: "1px solid #334155",
              background: "#1e293b",
              color: "#f1f5f9",
              fontSize: "1em",
              width: "100%",
              maxWidth: "400px",
              boxSizing: "border-box"
            }}
          />
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "24px",
          marginBottom: "40px"
        }}>
          <div>
            <h2 style={{ fontSize: "1.5em", marginBottom: "15px" }}>New Password Sequence</h2>
            <CubeLockAuth onSequenceChange={handleSequence1Change} mode="set" />
          </div>
          <div>
            <h2 style={{ fontSize: "1.5em", marginBottom: "15px" }}>Confirm New Password Sequence</h2>
            <CubeLockAuth onSequenceChange={handleSequence2Change} mode="set" />
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <button
            onClick={handleSubmitSet}
            style={{
              padding: "12px 24px",
              background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              fontSize: "1.05em",
              fontWeight: "600",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              boxShadow: "0 4px 15px rgba(59, 130, 246, 0.3)",
              outline: "none"
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 8px 25px rgba(59, 130, 246, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 4px 15px rgba(59, 130, 246, 0.3)";
            }}
          >
            Set Password
          </button>
        </div>

        {status && (
          <div style={{
            marginTop: "30px",
            padding: "14px 16px",
            background: "rgba(15, 23, 42, 0.8)",
            border: `1.5px solid ${getStatusStyle()}20`,
            borderRadius: "10px",
            textAlign: "center"
          }}>
            <p style={{
              color: getStatusStyle(),
              fontSize: "1em",
              margin: "0",
              fontWeight: "500"
            }}>
              {status}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

