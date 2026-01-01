import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import EmailLogin from "../components/Auth/EmailLogin";
import CubeLockAuth from "../components/Auth/CubeLockAuth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showEmailPasswordForm, setShowEmailPasswordForm] = useState(true);
  const [showCubeAuth, setShowCubeAuth] = useState(false);
  const [isCubeAuthEnabled, setIsCubeAuthEnabled] = useState(false);
  const [loginAttemptsRemaining, setLoginAttemptsRemaining] = useState(2);
  const [isTemporarilyBlocked, setIsTemporarilyBlocked] = useState(false);
  const [blockEndTime, setBlockEndTime] = useState(null);
  const [status, setStatus] = useState("Enter your credentials to continue");

  const navigate = useNavigate();

  useEffect(() => {
    if (isTemporarilyBlocked && blockEndTime) {
      const timer = setInterval(() => {
        const now = new Date().getTime();
        const timeLeft = blockEndTime - now;

        if (timeLeft <= 0) {
          clearInterval(timer);
          setIsTemporarilyBlocked(false);
          setLoginAttemptsRemaining(2); // Reset attempts after block
          setStatus("Enter your credentials to continue");
          setShowEmailPasswordForm(true); // Show email/password form again
        } else {
          const seconds = Math.ceil(timeLeft / 1000);
          setStatus(`Account temporarily blocked. Try again in ${seconds} seconds.`);
        }
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isTemporarilyBlocked, blockEndTime]);

  const handleEmailPasswordAttempt = async (submittedEmail, submittedPassword) => {
    setEmail(submittedEmail);
    setPassword(submittedPassword);
    if (!submittedEmail || !submittedPassword) {
      setStatus("⚠️ Please enter both email and password.");
      return false; // Indicate failure to EmailLogin
    }

    try {
      // First, check if cube auth is enabled for this email
      const checkAuthResponse = await fetch("http://localhost:5000/api/auth/check-auth-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: submittedEmail }),
      });

      const checkAuthData = await checkAuthResponse.json();

      if (checkAuthResponse.ok) {
        setIsCubeAuthEnabled(checkAuthData.is_cube_auth_enabled);

        if (checkAuthData.is_cube_auth_enabled) {
          setShowEmailPasswordForm(false);
          setShowCubeAuth(true);
          setStatus("Enter your 3D Cube password sequence.");
          return true; // Indicate success to EmailLogin for proceeding to cube auth
        } else {
          // If cube auth is not enabled, proceed with traditional login
          const loginResponse = await fetch("http://localhost:5000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: submittedEmail, password: submittedPassword }),
          });

          const loginData = await loginResponse.json();

          if (loginResponse.ok) {
            setStatus("🎉 Email/Password Login successful! Redirecting...");
            setTimeout(() => navigate("/"), 1500);
            return true; // Indicate success to EmailLogin
          } else {
            setStatus(`❌ Error: ${loginData.error}`);
            return false; // Indicate failure to EmailLogin
          }
        }
      } else {
        setStatus(`❌ Error: ${checkAuthData.error}`);
        return false; // Indicate failure to EmailLogin
      }
    } catch (error) {
      setStatus(`❌ Network error: ${error.message}`);
      return false; // Indicate failure to EmailLogin
    }
  };

  const handleCubeLoginAttempt = (success) => {
    if (success) {
      setStatus("🎉 3D Authentication successful! Redirecting...");
      setTimeout(() => navigate("/"), 1500);
    } else {
      setLoginAttemptsRemaining((prev) => prev - 1);
      if (loginAttemptsRemaining - 1 <= 0) {
        setIsTemporarilyBlocked(true);
        setBlockEndTime(new Date().getTime() + 60 * 1000); // Block for 60 seconds
        setShowEmailPasswordForm(false); // Hide forms during block
        setShowCubeAuth(false); // Hide cube auth during block
      } else {
        setStatus(`❌ Incorrect cube pattern. ${loginAttemptsRemaining - 1} attempts left.`);
      }
    }
  };

  const handleEmailLoginSuccess = () => {
    // This will be called if the traditional login is successful and no cube auth is needed
    setStatus("🎉 Login successful! Redirecting...");
    setTimeout(() => navigate("/"), 1500);
  };

  const handleEmailLoginError = () => {
    setStatus("❌ Invalid email or password.");
  };

  const getStatusStyle = () => {
    if (status.includes("🎉")) return "#10b981";
    if (status.includes("❌") || status.includes("⚠️")) return "#ef4444";
    return "#3b82f6";
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 text-gray-800 px-4">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-blue-700 mb-2">
          Secure Login Portal 🔒
        </h1>
        <p className="text-gray-500 text-sm">
          {status}
        </p>
      </div>

      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl border border-blue-100">
        {isTemporarilyBlocked ? (
          <div style={{
            color: getStatusStyle(),
            textAlign: "center",
            padding: "20px",
            background: "#fef2f2",
            borderRadius: "10px",
            border: "1px solid #ef4444"
          }}>
            <p>{status}</p>
          </div>
        ) : (
          <>
            {showEmailPasswordForm && (
              <EmailLogin
                onLoginAttempt={handleEmailPasswordAttempt}
                onLoginSuccess={handleEmailLoginSuccess}
                onLoginError={handleEmailLoginError}
              />
            )}

            {showCubeAuth && (
              <CubeLockAuth
                mode="login"
                loginAttemptsRemaining={loginAttemptsRemaining}
                onLoginAttempt={handleCubeLoginAttempt}
              />
            )}
          </>
        )}
      </div>

      <footer className="mt-10 text-gray-400 text-sm">
        © 2025 SecureAuth Labs — All Rights Reserved
      </footer>
    </div>
  );
}
