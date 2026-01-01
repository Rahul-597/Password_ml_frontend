import { useState } from "react";

export default function EmailLogin({ onLoginAttempt, onLoginSuccess, onLoginError }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("Logging in...");
    if (onLoginAttempt) {
      const success = await onLoginAttempt(email, password);
      if (success) {
        setStatus("Login successful!");
        if (onLoginSuccess) onLoginSuccess();
      } else {
        setStatus("Invalid credentials.");
        if (onLoginError) onLoginError();
      }
    }
  };

  const getStatusStyle = () => {
    if (status.includes("successful")) return "#10b981";
    if (status.includes("Invalid") || status.includes("Error")) return "#ef4444";
    return "#3b82f6";
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-center text-blue-600">
        Sign in with Email and Password
      </h2>

      {status && (
        <div style={{ color: getStatusStyle(), textAlign: "center" }}>
          {status}
        </div>
      )}

      <input
        type="email"
        placeholder="Enter your email"
        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <input
        type="password"
        placeholder="Enter your password"
        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <button
        type="submit"
        className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
      >
        Login
      </button>
    </form>
  );
}
