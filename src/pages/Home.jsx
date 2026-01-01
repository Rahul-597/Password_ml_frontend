import { Lock, Shield, Key, Users, CheckCircle, ArrowRight, Settings } from 'lucide-react';
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Home() {
  const [isCubeAuthEnabled, setIsCubeAuthEnabled] = useState(false);
  // In a real app, currentUserEmail would come from global auth state/context
  const [currentUserEmail, setCurrentUserEmail] = useState("test@example.com"); 
  const navigate = useNavigate();

  // Fetch initial 3D auth status on component mount
  useEffect(() => {
    const fetchAuthStatus = async () => {
      if (!currentUserEmail) return; // Only fetch if user is logged in
      try {
        const response = await fetch("http://localhost:3001/auth/check-auth-status", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: currentUserEmail }),
        });
        const data = await response.json();
        if (response.ok) {
          setIsCubeAuthEnabled(data.is_cube_auth_enabled);
        } else {
          console.error("Failed to fetch 3D auth status:", data.error);
        }
      } catch (error) {
        console.error("Network error fetching 3D auth status:", error);
      }
    };
    fetchAuthStatus();
  }, [currentUserEmail]);

  const handleToggleCubeAuth = async () => {
    if (!currentUserEmail) {
      alert("Please log in to change 3D authentication settings.");
      return;
    }

    const newStatus = !isCubeAuthEnabled;
    try {
      const response = await fetch("http://localhost:3001/auth/toggle-cube-auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: currentUserEmail, enable: newStatus }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsCubeAuthEnabled(newStatus);
        alert(data.message);
        if (newStatus) {
          // If enabling, and cube_face_pattern is NOT set, redirect to set it
          // This needs a more robust check from backend, currently simplified.
          // The backend /check-auth-status does not return cube_face_pattern, which it should for this check.
          // For now, assuming if enabling and it was previously disabled, the pattern needs setting.
          // A real implementation would fetch user details including cube_face_pattern here.
          const userDetailsResponse = await fetch("http://localhost:3001/auth/check-auth-status", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email: currentUserEmail }),
          });
          const userDetails = await userDetailsResponse.json();
          
          // This is a placeholder logic. Real logic needs backend to return if cube_face_pattern is NULL.
          // For now, if we enable, we assume user needs to set it.
          if (newStatus && !userDetails.cube_face_pattern_set) { // `cube_face_pattern_set` needs to be added to check-auth-status endpoint
            navigate("/set-cube-password");
          }
        }
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      alert(`Network error: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
        <div className="mb-8">
          <Shield className="w-20 h-20 text-indigo-600 mx-auto mb-4" />
        </div>
        
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Secure Authentication Blog
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-2xl">
          Learn everything about modern authentication, security best practices, and protecting your web applications.
        </p>

        <div className="flex gap-4 mb-16">
          <button className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center gap-2">
            Explore Articles <ArrowRight className="w-5 h-5" />
          </button>
          <button className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition border-2 border-indigo-600">
            Get Started
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full">
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
            <Lock className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Secure Sessions
            </h3>
            <p className="text-gray-600">
              Learn how to implement secure session management and token-based authentication.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
            <Key className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              OAuth & SSO
            </h3>
            <p className="text-gray-600">
              Discover OAuth 2.0, OpenID Connect, and single sign-on implementations.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
            <Users className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              User Management
            </h3>
            <p className="text-gray-600">
              Best practices for password policies, multi-factor authentication, and user roles.
            </p>
          </div>
          <Link to="/set-cube-password" className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition flex flex-col items-center justify-center">
            <Key className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Set/Reset Cube Password
            </h3>
            <p className="text-gray-600 text-center">
              Set or reset your cube-based authentication password.
            </p>
          </Link>
        </div>

        {/* Settings Section - New */}
        <div className="mt-20 w-full max-w-4xl bg-white p-8 rounded-xl shadow-md">
          <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <Settings className="w-8 h-8 text-indigo-600" />
            Authentication Settings
          </h2>
          <div className="flex items-center justify-between py-4 border-b border-gray-200 last:border-b-0">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">3D Cube Authentication</h3>
              <p className="text-gray-600 text-sm">Enable or disable interactive 3D cube login.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                value=""
                className="sr-only peer"
                checked={isCubeAuthEnabled}
                onChange={handleToggleCubeAuth}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              <span className="ml-3 text-sm font-medium text-gray-900 dark:text-gray-300">
                {isCubeAuthEnabled ? "Enabled" : "Disabled"}
              </span>
            </label>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full mt-16">
          <div className="text-center">
            <div className="text-4xl font-bold text-indigo-600 mb-2">50+</div>
            <div className="text-gray-600">Authentication Tutorials</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-indigo-600 mb-2">100%</div>
            <div className="text-gray-600">Security Focused</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-indigo-600 mb-2">24/7</div>
            <div className="text-gray-600">Updated Content</div>
          </div>
        </div>

        {/* Latest Topics */}
        <div className="mt-20 w-full max-w-4xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Latest Topics</h2>
          <div className="space-y-4">
            {[
              'JWT vs Session Tokens: Which Should You Choose?',
              'Implementing Two-Factor Authentication in 2025',
              'Password Hashing: Bcrypt, Argon2, and Beyond',
              'Securing APIs with OAuth 2.0'
            ].map((topic, index) => (
              <div key={index} className="bg-white p-5 rounded-lg shadow-md hover:shadow-lg transition flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                  <span className="text-lg text-gray-800">{topic}</span>
                </div>
                <ArrowRight className="w-5 h-5 text-indigo-600" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* About Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-6 h-6 text-indigo-400" />
                <h3 className="text-white font-bold text-lg">AuthBlog</h3>
              </div>
              <p className="text-sm text-gray-400">
                Your trusted resource for authentication best practices and web security tutorials.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-indigo-400 transition">Home</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition">Articles</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition">Tutorials</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition">About Us</a></li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="text-white font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-indigo-400 transition">Documentation</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition">API Reference</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition">Code Examples</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition">Security Guide</a></li>
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h4 className="text-white font-semibold mb-4">Stay Updated</h4>
              <p className="text-sm text-gray-400 mb-3">
                Get the latest authentication tips delivered to your inbox.
              </p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Your email" 
                  className="flex-1 px-3 py-2 rounded bg-gray-800 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                />
                <button className="bg-indigo-600 px-4 py-2 rounded text-sm font-semibold hover:bg-indigo-700 transition">
                  Subscribe
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-400 mb-4 md:mb-0">
              © 2025 AuthBlog. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="hover:text-indigo-400 transition">Privacy Policy</a>
              <a href="#" className="hover:text-indigo-400 transition">Terms of Service</a>
              <a href="#" className="hover:text-indigo-400 transition">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}