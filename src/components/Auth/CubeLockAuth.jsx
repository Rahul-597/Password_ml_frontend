
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const CubeLockAuth = ({ onSequenceChange, mode, loginAttemptsRemaining, onLoginAttempt }) => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const cubesRef = useRef([]);
  const removedSequenceRef = useRef([]);
  const savedSequenceRef = useRef([]);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const cubeIdRef = useRef(1); // Not used anymore, can be removed

  const [status, setStatus] = useState("SERVER idle");

  // ------------------- Cube Functions -------------------
  const createCubes = () => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    const cubeSize = 1.0;
    const gap = 0.3;
    const gridSize = 2;

    // Calculate total group width for proper centering
    const totalSize = gridSize * cubeSize + (gridSize - 1) * gap;
    const offset = totalSize / 2 - cubeSize / 2;

    for (let x = 0; x < gridSize; x++) {
      for (let y = 0; y < gridSize; y++) {
        for (let z = 0; z < gridSize; z++) {
          const geometry = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
          const material = new THREE.MeshStandardMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.7, 0.6),
            metalness: 0.1,
            roughness: 0.4
          });
          const cube = new THREE.Mesh(geometry, material);

          cube.position.set(
            x * (cubeSize + gap) - offset,
            y * (cubeSize + gap) - offset,
            z * (cubeSize + gap) - offset
          );

          cube.userData.id = `cube${x}${y}${z}`;
          cube.userData.originalPosition = cube.position.clone();
          cube.userData.originalColor = material.color.getHex();
          localStorage.setItem(`cubeColor_${cube.userData.id}`, material.color.getHex().toString());
          scene.add(cube);
          cubesRef.current.push(cube);
        }
      }
    }
  };

  const removeAllCubes = () => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;
    cubesRef.current.forEach((cube) => {
      scene.remove(cube);
      cube.geometry.dispose();
      cube.material.dispose();
    });
    cubesRef.current = [];
  };

  // ------------------- Three.js Setup -------------------
  useEffect(() => {
    const initializeThreeJs = () => {
      const container = containerRef.current;
      if (!container) {
        console.error("Three.js containerRef is null after timeout.");
        return;
      }

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0f172a);

      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
      camera.position.set(4, 4, 6);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });

      const updateRendererSize = () => {
        const rect = container.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        if (width > 0 && height > 0) {
          renderer.setSize(width, height);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        }
      };

      updateRendererSize();
      container.appendChild(renderer.domElement);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
      directionalLight.position.set(5, 5, 5);
      directionalLight.castShadow = true;
      scene.add(directionalLight);

      const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
      scene.add(ambientLight);

      const pointLight = new THREE.PointLight(0xffffff, 0.5);
      pointLight.position.set(-5, -5, -5);
      scene.add(pointLight);

      sceneRef.current = scene;
      cameraRef.current = camera;
      rendererRef.current = renderer;

      createCubes();

      const animate = () => {
        requestAnimationFrame(animate);
        cubesRef.current.forEach((cube) => {
          cube.rotation.x += 0.005;
          cube.rotation.y += 0.005;
        });
        renderer.render(scene, camera);
      };
      animate();

      const handleClick = (event) => {
        const rect = renderer.domElement.getBoundingClientRect();
        mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycasterRef.current.setFromCamera(mouseRef.current, camera);
        const intersects = raycasterRef.current.intersectObjects(cubesRef.current);

        if (intersects.length > 0) {
          const cube = intersects[0].object;

          if (!removedSequenceRef.current.includes(cube.userData.id)) {
            const originalScale = cube.scale.clone();
            cube.scale.multiplyScalar(1.2);

            setTimeout(() => {
              cube.scale.copy(originalScale);
            }, 200);

            removedSequenceRef.current.push(cube.userData.id);

            const fadeOut = () => {
              if (cube.material.opacity > 0) {
                cube.material.opacity -= 0.05;
                cube.material.transparent = true;
                requestAnimationFrame(fadeOut);
              } else {
                scene.remove(cube);
                cubesRef.current = cubesRef.current.filter((c) => c !== cube);
              }
            };
            fadeOut();

            const sequenceNumber = removedSequenceRef.current.length;
            setStatus(`🎯 Cube ${cube.userData.id} removed (${sequenceNumber}/8)`);
          }
        }
      };

      const handleResize = () => {
        updateRendererSize();
      };

      window.addEventListener('resize', handleResize);
      renderer.domElement.addEventListener("click", handleClick);

      return () => {
        window.removeEventListener('resize', handleResize);
        renderer.domElement.removeEventListener("click", handleClick);
        removeAllCubes();
        renderer.dispose();
      };
    };

    // Defer initialization to ensure container is fully rendered
    const timeoutId = setTimeout(initializeThreeJs, 100);

    return () => clearTimeout(timeoutId);
  }, []);

  // ------------------- Authentication Logic -------------------
  const handleSave = async () => {
    if (removedSequenceRef.current.length === 0) {
      setStatus("⚠️ Remove some cubes first to create a password");
      return;
    }

    if (removedSequenceRef.current.length < 3) {
      setStatus("⚠️ Password too short! Remove at least 3 cubes");
      return;
    }

    const email = "test@example.com"; // Placeholder email, should be passed as prop or fetched from context
    const cube_face_pattern = JSON.stringify(removedSequenceRef.current);

    try {
      const response = await fetch("http://localhost:3001/auth/set-cube-pattern", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, cube_face_pattern }),
      });

      const data = await response.json();

      if (response.ok) {
        savedSequenceRef.current = [...removedSequenceRef.current];
        setStatus(`✅ Password saved! (${savedSequenceRef.current.length} cubes)`);
      } else {
        setStatus(`❌ Error saving password: ${data.error}`);
      }
    } catch (error) {
      setStatus(`❌ Network error: ${error.message}`);
    }

    // Reset for next interaction
    removedSequenceRef.current = [];
    cubeIdRef.current = 1;

    removeAllCubes();
    createCubes();
  };

  const handleVerify = async () => {
    if (mode !== "login" && (!savedSequenceRef.current || savedSequenceRef.current.length === 0)) {
      setStatus("❌ No password saved yet. Save a sequence first.");
      return;
    }

    if (removedSequenceRef.current.length === 0) {
      setStatus("⚠️ Remove some cubes to attempt verification");
      return;
    }

    const email = "test@example.com"; // Placeholder email, should be passed as prop
    const cube_face_pattern = removedSequenceRef.current;

    try {
      const response = await fetch("http://localhost:3001/auth/cube-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, cube_face_pattern }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("🎉 Authentication successful! Welcome back!");
        if (onLoginAttempt) onLoginAttempt(true);
        // Reset for security
        setTimeout(() => {
          removedSequenceRef.current = [];
          removeAllCubes();
          createCubes();
          setStatus("Ready for next authentication");
        }, 2000);
      } else {
        setStatus(`❌ Incorrect password sequence! ${data.error}`);
        if (onLoginAttempt) onLoginAttempt(false);
        // Reset cubes but keep saved sequence
        removedSequenceRef.current = [];
        removeAllCubes();
        createCubes();
      }
    } catch (error) {
      setStatus(`❌ Network error: ${error.message}`);
      if (onLoginAttempt) onLoginAttempt(false);
      removedSequenceRef.current = [];
      removeAllCubes();
      createCubes();
    }
  };

  const isVerifyButtonDisabled = mode === "login" && loginAttemptsRemaining !== undefined && loginAttemptsRemaining <= 0;

  const handleUndoLast = () => {
    if (removedSequenceRef.current.length === 0) {
      setStatus("⚠️ No cubes to undo");
      return;
    }

    // Get the last removed cube ID and restore it to the scene
    const lastRemovedId = removedSequenceRef.current.pop();

    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    // Parse cube position from ID (cubeXYZ format)
    const match = lastRemovedId.match(/cube(\d)(\d)(\d)/);
    if (match) {
      const [, x, y, z] = match.map(Number);
      const cubeSize = 1.0;
      const gap = 0.3;
      const gridSize = 2;
      const totalSize = gridSize * cubeSize + (gridSize - 1) * gap;
      const offset = totalSize / 2 - cubeSize / 2;

      const geometry = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
      // Retrieve original color from localStorage
      const storedColor = localStorage.getItem(`cubeColor_${lastRemovedId}`);
      const material = new THREE.MeshStandardMaterial({
        color: storedColor ? parseInt(storedColor, 10) : new THREE.Color().setHSL(Math.random(), 0.7, 0.6).getHex(),
        metalness: 0.1,
        roughness: 0.4
      });
      const cube = new THREE.Mesh(geometry, material);

      cube.position.set(
        x * (cubeSize + gap) - offset,
        y * (cubeSize + gap) - offset,
        z * (cubeSize + gap) - offset
      );

      cube.userData.id = lastRemovedId;
      cube.userData.originalPosition = cube.position.clone();
      cube.userData.originalColor = material.color.getHex();
      scene.add(cube);
      cubesRef.current.push(cube);

      setStatus(`↶ Undid last removal: ${lastRemovedId}`);
    }
  };

  const handleReset = () => {
    removedSequenceRef.current = [];
    cubeIdRef.current = 1;
    removeAllCubes();
    createCubes();
    setStatus("🔄 Cubes reset - ready to create password");
  };

  const getStatusStyle = () => {
    if (status.includes("✅")) return "#10b981";
    if (status.includes("❌")) return "#ef4444";
    if (status.includes("SERVER idle")) return "#3b82f6";
    return "#64748b";
  };

  // Call onSequenceChange whenever the removedSequenceRef changes
  useEffect(() => {
    if (onSequenceChange) {
      onSequenceChange(removedSequenceRef.current);
    }
  }, [removedSequenceRef.current, onSequenceChange]);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      padding: "40px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto"
      }}>
        {/* Header */}
        <div style={{ marginBottom: "40px" }}>
          <h1 style={{
            color: "#f1f5f9",
            fontSize: "2.5em",
            fontWeight: "700",
            margin: "0 0 8px 0",
            letterSpacing: "-1px"
          }}>
            Cube Removal Authentication
          </h1>
          <p style={{
            color: "#94a3b8",
            fontSize: "1.05em",
            margin: "0",
            fontWeight: "400"
          }}>
            Secure your account with biometric gesture authentication
          </p>
          
          {/* Divider */}
          <div style={{
            height: "1px",
            background: "linear-gradient(90deg, transparent 0%, #334155 50%, transparent 100%)",
            margin: "24px 0"
          }}></div>
        </div>

        {/* Main Container */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "minmax(400px, 1fr) 350px",
          gap: "24px",
          alignItems: "start",
          marginBottom: "40px"
        }}>
          {/* Canvas Container */}
          <div style={{
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
            borderRadius: "20px",
            padding: "20px",
            border: "2px solid #334155",
            boxShadow: "0 25px 70px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
            minHeight: "500px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <div ref={containerRef} style={{
              width: "100%",
              maxWidth: "500px",
              aspectRatio: "1",
              borderRadius: "16px",
              overflow: "hidden",
              background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)",
              border: "1px solid #475569",
              boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.3)",
              minHeight: "auto"
            }}></div>
            <div style={{
              marginTop: "20px",
              textAlign: "center",
              padding: "12px 16px",
              background: "rgba(15, 23, 42, 0.8)",
              borderRadius: "12px",
              border: "1px solid #334155"
            }}>
              <p style={{
                color: "#cbd5e1",
                fontSize: "0.95em",
                margin: "0",
                fontWeight: "500"
              }}>
                🔐 Click cubes to create your password sequence
              </p>
              <p style={{
                color: "#94a3b8",
                fontSize: "0.85em",
                margin: "6px 0 0 0"
              }}>
                Remove cubes in the order you want to remember
              </p>
            </div>
          </div>

          {/* Control Panel */}
          <div style={{
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
            borderRadius: "20px",
            padding: "24px",
            border: "2px solid #334155",
            boxShadow: "0 25px 70px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
            height: "fit-content",
            minWidth: "320px"
          }}>
            <div style={{ marginBottom: "20px" }}>
              <h2 style={{
                color: "#f1f5f9",
                fontSize: "1.4em",
                fontWeight: "700",
                margin: "0 0 8px 0",
                letterSpacing: "-0.5px"
              }}>
                🔐 Security Panel
              </h2>
              <p style={{
                color: "#cbd5e1",
                fontSize: "0.9em",
                margin: "0",
                lineHeight: "1.5",
                fontWeight: "400"
              }}>
                Manage your 3D password sequence
              </p>
            </div>

            {/* Buttons */}
            {mode === "reset" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <button
                  onClick={handleSave}
                  style={{
                    padding: "12px 16px",
                    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    fontSize: "0.95em",
                    fontWeight: "600",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
                    outline: "none"
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow = "0 4px 15px rgba(16, 185, 129, 0.3)";
                  }}
                >
                  Save Sequence
                </button>

                <button
                  onClick={handleUndoLast}
                  style={{
                    padding: "12px 16px",
                    background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    fontSize: "0.95em",
                    fontWeight: "600",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    boxShadow: "0 4px 15px rgba(245, 158, 11, 0.3)",
                    outline: "none"
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow = "0 8px 25px rgba(245, 158, 11, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow = "0 4px 15px rgba(245, 158, 11, 0.3)";
                  }}
                >
                  ↶ Undo Last
                </button>

                <button
                  onClick={handleReset}
                  style={{
                    padding: "12px 16px",
                    background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    fontSize: "0.95em",
                    fontWeight: "600",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    boxShadow: "0 4px 15px rgba(239, 68, 68, 0.3)",
                    outline: "none"
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow = "0 8px 25px rgba(239, 68, 68, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow = "0 4px 15px rgba(239, 68, 68, 0.3)";
                  }}
                >
                  Reset Cubes
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <button
                  onClick={handleVerify}
                  disabled={isVerifyButtonDisabled}
                  style={{
                    padding: "12px 16px",
                    background: isVerifyButtonDisabled ? "#64748b" : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "10px",
                    cursor: isVerifyButtonDisabled ? "not-allowed" : "pointer",
                    fontSize: "0.95em",
                    fontWeight: "600",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    boxShadow: isVerifyButtonDisabled ? "none" : "0 4px 15px rgba(59, 130, 246, 0.3)",
                    outline: "none"
                  }}
                  onMouseEnter={(e) => {
                    if (!isVerifyButtonDisabled) {
                      e.target.style.transform = "translateY(-2px)";
                      e.target.style.boxShadow = "0 8px 25px rgba(59, 130, 246, 0.4)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isVerifyButtonDisabled) {
                      e.target.style.transform = "translateY(0)";
                      e.target.style.boxShadow = "0 4px 15px rgba(59, 130, 246, 0.3)";
                    }
                  }}
                >
                  Verify Sequence {mode === "login" && loginAttemptsRemaining !== undefined && `(${loginAttemptsRemaining} attempts left)`}
                </button>
              </div>
            )}

            {/* Status Display */}
            <div style={{
              marginTop: "24px",
              padding: "14px 16px",
              background: "rgba(15, 23, 42, 0.8)",
              border: `1.5px solid ${getStatusStyle()}20`,
              borderRadius: "10px",
              minHeight: "44px",
              display: "flex",
              alignItems: "center"
            }}>
              <div>
                <p style={{
                  color: "#94a3b8",
                  fontSize: "0.8em",
                  margin: "0 0 4px 0",
                  fontWeight: "500",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px"
                }}>
                  Status
                </p>
                <p style={{
                  color: getStatusStyle(),
                  fontSize: "0.95em",
                  margin: "0",
                  fontWeight: "500",
                  wordBreak: "break-word"
                }}>
                  {status}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CubeLockAuth;