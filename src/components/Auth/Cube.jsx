import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useNavigate } from "react-router-dom";

const CubeVerify = () => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const cubesRef = useRef([]);
  const removedSequenceRef = useRef([]);
  const savedSequenceRef = useRef([]);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const cubeIdRef = useRef(1);
  const [status, setStatus] = useState("Awaiting verification...");
  const navigate = useNavigate();

  // ------------------- Cube Setup -------------------
  const createCubes = () => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;
    const cubeSize = 0.8;
    const gap = 0.5;
    const gridSize = 2;
    const _totalSize = gridSize * cubeSize + (gridSize - 1) * gap;

    for (let x = 0; x < gridSize; x++) {
      for (let y = 0; y < gridSize; y++) {
        for (let z = 0; z < gridSize; z++) {
          const geometry = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
          const material = new THREE.MeshStandardMaterial({ color: Math.floor(Math.random() * 0xffffff) });
          const cube = new THREE.Mesh(geometry, material);
          cube.position.set(
            x * (cubeSize + gap) - _totalSize / 2 + cubeSize / 2,
            y * (cubeSize + gap) - _totalSize / 2 + cubeSize / 2,
            z * (cubeSize + gap) - _totalSize / 2 + cubeSize / 2
          );
          cube.userData.id = "cube" + cubeIdRef.current++;
          scene.add(cube);
          cubesRef.current.push(cube);
        }
      }
    }
  };

  const removeAllCubes = () => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;
    cubesRef.current.forEach((cube) => scene.remove(cube));
    cubesRef.current = [];
  };

  // ------------------- Setup -------------------
  useEffect(() => {
    const container = containerRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(5, 5, 7);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(10, 10, 10);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x404040));

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;

    createCubes();

    // Load saved sequence
    const saved = JSON.parse(localStorage.getItem("cubePassword") || "[]");
    savedSequenceRef.current = saved;

    const animate = () => {
      requestAnimationFrame(animate);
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
          removedSequenceRef.current.push(cube.userData.id);
          scene.remove(cube);
          cubesRef.current = cubesRef.current.filter((c) => c !== cube);
          setStatus(`Cube removed: ${cube.userData.id}`);
        }
      }
    };

    renderer.domElement.addEventListener("click", handleClick);

    return () => {
      renderer.domElement.removeEventListener("click", handleClick);
      removeAllCubes();
      renderer.dispose();
    };
  }, []);

  // ------------------- Verify Sequence -------------------
  useEffect(() => {
    if (removedSequenceRef.current.length === savedSequenceRef.current.length &&
        savedSequenceRef.current.length > 0) {
      let match = true;
      for (let i = 0; i < savedSequenceRef.current.length; i++) {
        if (removedSequenceRef.current[i] !== savedSequenceRef.current[i]) {
          match = false;
          break;
        }
      }

      if (match) {
        setStatus("✅ Sequence verified! Redirecting...");
        setTimeout(() => navigate("/page"), 1500);
      } else {
        setStatus("❌ Sequence mismatch. Try again.");
      }
    }
  }, [status, navigate]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "#f1f5f9",
      }}
    >
      <h1>Verify Your Cube Sequence</h1>
      <div
        ref={containerRef}
        style={{
          width: "500px",
          height: "500px",
          border: "2px solid #334155",
          borderRadius: "10px",
          background: "#0f172a",
        }}
      ></div>
      <p style={{ marginTop: "20px", color: "#94a3b8" }}>{status}</p>
    </div>
  );
};

export default CubeVerify;
