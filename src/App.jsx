import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register"; // Import the new Register component
import ImageMatrixAuth from "./components/Auth/ImageMatrixAuth";
import CubeFaceAuth from "./components/Auth/CubeLockAuth";
import Cube from "./components/Auth/Cube";
import SetCubeLockPassword from "./pages/SetCubeLockPassword";

function App() {
  return (
    <Router>
        <nav className="bg-white border-b border-blue-100 shadow-sm px-6 py-4 flex justify-between items-center">
      <h1 className="text-2xl font-extrabold text-blue-700 tracking-tight">
        Authentication Portal 🔒
      </h1>
      <div className="space-x-4">
        <Link
          to="/"
          className="text-blue-700 hover:text-blue-900 font-medium transition-colors"
        >
          Home
        </Link>
        <Link
          to="/login"
          className="text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-medium transition-all duration-200"
        >
          Login
        </Link>
        <Link
          to="/register"
          className="text-blue-700 hover:text-blue-900 font-medium transition-colors"
        >
          Register
        </Link>
      </div>
    </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} /> {/* Add the new Register route */}
        <Route path="/matauth" element={<ImageMatrixAuth />} />
        <Route path="/cubauth" element={<CubeFaceAuth mode="login"/>} />
        <Route path="/cube" element={<Cube/>} /> 
        <Route path="/set-cube-password" element={<SetCubeLockPassword />} />
      </Routes>
    </Router>
  );
}

export default App;
