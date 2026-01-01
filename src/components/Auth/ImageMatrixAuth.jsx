import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ImageMatrixAuth() {
  const navigate = useNavigate();
  const PASSWORD = [0, 1, 2, 3]; // Predefined password
  const MAX_ATTEMPTS = 3;

  const [selected, setSelected] = useState([]);
  const [gridSeed, setGridSeed] = useState(Date.now());
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const handleSelect = (index) => {
    if (loading) return;

    const newSelected = [...selected, index];
    setSelected(newSelected);

    // Start loading new images
    setLoading(true);
    setTimeout(() => {
      setGridSeed(Date.now());
      setLoading(false);
    }, 1000);

    // Check password after 4 selections
    if (newSelected.length === PASSWORD.length) {
      const isCorrect = newSelected.every((val, i) => val === PASSWORD[i]);
      if (isCorrect) {
        navigate("/");
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);

        if (newAttempts >= MAX_ATTEMPTS) {
          alert("Maximum attempts exceeded! Redirecting to login.");
          navigate("/login");
        } else {
          alert(`Incorrect pattern! You have ${MAX_ATTEMPTS - newAttempts} attempt(s) left.`);
          setSelected([]);
        }
      }
    }
  };

  return (
    <div className="text-center p-4">
      <h2 className="text-xl font-semibold text-indigo-600 mb-4">
        Image Matrix Authentication 🧩
      </h2>
      <p className="text-gray-600 mb-4">
        Select your secret pattern from the 3×3 image grid.
      </p>

      <div className="grid grid-cols-3 gap-3 justify-center max-w-sm mx-auto">
        {[...Array(9)].map((_, i) => (
          <div
            key={i}
            className={`w-24 h-24 rounded-lg cursor-pointer hover:scale-105 transition-transform border-2 flex items-center justify-center ${
              selected.includes(i) ? "border-indigo-500" : "border-transparent"
            }`}
            onClick={() => handleSelect(i)}
          >
            {loading ? (
              <div className="w-full h-full bg-gray-300 animate-pulse rounded-lg" />
            ) : (
              <img
                src={`https://picsum.photos/seed/${gridSeed + i}/100`}
                alt={`Grid ${i + 1}`}
                className="w-full h-full rounded-lg object-cover"
              />
            )}
          </div>
        ))}
      </div>

      <p className="mt-4 text-gray-500">
        Selected: {selected.map((i) => i + 1).join(", ")}
      </p>
      <p className="mt-2 text-red-500">
        Attempts left: {MAX_ATTEMPTS - attempts}
      </p>
    </div>
  );
}
