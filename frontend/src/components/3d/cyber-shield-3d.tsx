import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Shield, Cpu, Bot, Zap, RefreshCw, AlertTriangle, CheckCircle2 } from "lucide-react";
import { TextRoll } from "@/components/ui/skiper-ui";

export type DefenseMode = "quantum" | "neural" | "quarantine";

interface CyberShield3DProps {
  mode?: DefenseMode;
  onModeChange?: (mode: DefenseMode) => void;
  className?: string;
}

export const CyberShield3D: React.FC<CyberShield3DProps> = ({
  mode: controlledMode,
  onModeChange,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeMode, setActiveMode] = useState<DefenseMode>(controlledMode || "quantum");
  const [threatStatus, setThreatStatus] = useState<string>("SYSTEM NOMINAL // PQC LATTICE ACTIVE");
  const [isDeflecting, setIsDeflecting] = useState(false);
  const [telemetry, setTelemetry] = useState({
    latticeIntegrity: 99.8,
    entropyScore: 4096,
    activeQubits: 128,
  });

  const mode = controlledMode || activeMode;
  const attackTriggerRef = useRef<(() => void) | null>(null);

  const handleModeSelect = (newMode: DefenseMode) => {
    setActiveMode(newMode);
    if (onModeChange) onModeChange(newMode);
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 18;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Group to hold all 3D defense objects
    const defenseGroup = new THREE.Group();
    scene.add(defenseGroup);

    // 1. Quantum Core (Inner Icosahedron)
    const coreGeo = new THREE.IcosahedronGeometry(3.2, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xfaae33, // Tiger Gold
      wireframe: true,
      roughness: 0.2,
      metalness: 0.9,
      emissive: 0x823513,
      emissiveIntensity: 0.4,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    defenseGroup.add(coreMesh);

    // Inner Glowing Solid Core
    const innerGeo = new THREE.OctahedronGeometry(1.8, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.8,
      emissive: 0xfaae33,
      emissiveIntensity: 0.8,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    defenseGroup.add(innerMesh);

    // 2. Quantum Lattice Rings (NIST FIPS 203/204 Representation)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfaae33,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.05, 16, 100), ringMat);
    ring1.rotation.x = Math.PI / 3;
    defenseGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(5.8, 0.05, 16, 100), ringMat.clone());
    (ring2.material as THREE.MeshBasicMaterial).opacity = 0.3;
    ring2.rotation.y = Math.PI / 4;
    defenseGroup.add(ring2);

    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.04, 16, 100), ringMat.clone());
    (ring3.material as THREE.MeshBasicMaterial).opacity = 0.25;
    ring3.rotation.x = -Math.PI / 4;
    defenseGroup.add(ring3);

    // 3. Ambient Particle Matrix (1,800 Particles)
    const particleCount = 1800;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const originalPositions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      const radius = 6.5 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      positions[i] = x;
      positions[i + 1] = y;
      positions[i + 2] = z;

      originalPositions[i] = x;
      originalPositions[i + 1] = y;
      originalPositions[i + 2] = z;

      velocities[i] = (Math.random() - 0.5) * 0.02;
      velocities[i + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i + 2] = (Math.random() - 0.5) * 0.02;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xfaae33,
      size: 0.12,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    defenseGroup.add(particleSystem);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xfaae33, 4, 30);
    pointLight.position.set(5, 8, 8);
    scene.add(pointLight);

    const redLight = new THREE.PointLight(0xd1255c, 2, 25);
    redLight.position.set(-8, -5, -4);
    scene.add(redLight);

    // Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      mouseX = x * 2;
      mouseY = y * 2;
      targetRotationY = mouseX * 0.8;
      targetRotationX = -mouseY * 0.8;
    };

    container.addEventListener("mousemove", onMouseMove);

    // Attack Deflection Pulse Animation trigger
    attackTriggerRef.current = () => {
      setIsDeflecting(true);
      setThreatStatus("ATTACK INTERCEPTED // DEFLECTING VECTOR TO SANDBOX");
      setTelemetry((prev) => ({
        ...prev,
        entropyScore: Math.floor(prev.entropyScore * 1.05),
        activeQubits: prev.activeQubits + 8,
      }));

      // Flash core red then restore gold
      coreMat.color.setHex(0xd1255c);
      coreMat.emissive.setHex(0xff0044);
      coreMat.emissiveIntensity = 2.0;
      pointLight.color.setHex(0xd1255c);
      pointLight.intensity = 8;

      setTimeout(() => {
        coreMat.color.setHex(0xfaae33);
        coreMat.emissive.setHex(0x823513);
        coreMat.emissiveIntensity = 0.5;
        pointLight.color.setHex(0xfaae33);
        pointLight.intensity = 4;
        setIsDeflecting(false);
        setThreatStatus("SYSTEM SECURE // MITIGATION PERSISTED");
      }, 1200);
    };

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth camera / group rotation with mouse tracking
      defenseGroup.rotation.y += 0.004 + (targetRotationY - defenseGroup.rotation.y) * 0.05;
      defenseGroup.rotation.x += (targetRotationX - defenseGroup.rotation.x) * 0.05;

      // Rotate individual components
      coreMesh.rotation.y = elapsedTime * 0.3;
      coreMesh.rotation.x = elapsedTime * 0.15;

      innerMesh.rotation.y = -elapsedTime * 0.5;
      innerMesh.rotation.z = elapsedTime * 0.4;

      ring1.rotation.z = elapsedTime * 0.4;
      ring2.rotation.x = elapsedTime * 0.35;
      ring3.rotation.y = -elapsedTime * 0.3;

      // Breathing scale effect
      const breathe = 1 + Math.sin(elapsedTime * 2) * 0.03;
      coreMesh.scale.set(breathe, breathe, breathe);

      // Particle subtle flow
      const posArr = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount * 3; i += 3) {
        posArr[i] += velocities[i];
        posArr[i + 1] += velocities[i + 1];
        posArr[i + 2] += velocities[i + 2];

        // Return to sphere bounds if drifted too far
        const distSq = posArr[i] ** 2 + posArr[i + 1] ** 2 + posArr[i + 2] ** 2;
        if (distSq > 220 || distSq < 30) {
          posArr[i] = originalPositions[i];
          posArr[i + 1] = originalPositions[i + 1];
          posArr[i + 2] = originalPositions[i + 2];
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener("mousemove", onMouseMove);
      resizeObserver.disconnect();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      coreGeo.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, []);

  const triggerSimulatedAttack = (attackName: string) => {
    if (attackTriggerRef.current) {
      attackTriggerRef.current();
    }
    setThreatStatus(`INTERCEPTING: ${attackName} -> AUTONOMOUS REMEDIATION ENGAGED`);
  };

  return (
    <div className={`relative w-full rounded-3xl bg-[#281006]/70 border border-[#6b2e12] overflow-hidden ${className}`}>
      {/* 3D WebGL Canvas Viewport */}
      <div
        ref={containerRef}
        className="relative w-full h-[380px] sm:h-[460px] md:h-[520px] cursor-grab active:cursor-grabbing"
      />

      {/* Floating Holographic HUD Overlay */}
      <div className="absolute top-4 left-4 right-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pointer-events-none z-10">
        <div className="flex items-center gap-2 bg-[#402011]/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#823513] text-xs font-mono text-[#faae33] shadow-lg">
          <span className={`h-2 w-2 rounded-full ${isDeflecting ? "bg-red-500 animate-ping" : "bg-[#faae33] animate-pulse"}`} />
          <span className="font-bold uppercase tracking-wider">{mode.toUpperCase()} SHIELD ACTIVE</span>
          <span className="text-[#faae33]/50">|</span>
          <span className="text-[11px] text-[#faae33]/80">FIPS 203 ML-KEM-1024</span>
        </div>

        {/* Real-time Telemetry Metrics Pill */}
        <div className="flex items-center gap-4 bg-[#402011]/85 backdrop-blur-md px-4 py-1.5 rounded-full border border-[#823513] text-xs font-mono text-[#faae33]/90">
          <div>
            <span className="text-[10px] text-[#faae33]/60 uppercase">Entropy: </span>
            <span className="font-bold text-[#faae33]">{telemetry.entropyScore} bits</span>
          </div>
          <div>
            <span className="text-[10px] text-[#faae33]/60 uppercase">Qubits: </span>
            <span className="font-bold text-[#faae33]">{telemetry.activeQubits}</span>
          </div>
          <div>
            <span className="text-[10px] text-[#faae33]/60 uppercase">Integrity: </span>
            <span className="font-bold text-emerald-400">{telemetry.latticeIntegrity}%</span>
          </div>
        </div>
      </div>

      {/* Status Bar Banner */}
      <div className="absolute top-16 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-md border border-[#823513] text-[11px] font-mono text-emerald-400 flex items-center gap-2 pointer-events-none z-10">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
        <span>{threatStatus}</span>
      </div>

      {/* Interactive Attack Simulator & Mode Controls at Bottom */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-col md:flex-row items-center justify-between gap-3 z-10">
        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-1.5 bg-[#402011]/90 backdrop-blur-md p-1 rounded-xl border border-[#823513]">
          <button
            onClick={() => handleModeSelect("quantum")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
              mode === "quantum"
                ? "bg-[#faae33] text-[#281006] font-bold shadow-md"
                : "text-[#faae33]/70 hover:text-[#faae33] hover:bg-[#823513]/40"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" /> PQC Lattice
          </button>
          <button
            onClick={() => handleModeSelect("neural")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
              mode === "neural"
                ? "bg-[#faae33] text-[#281006] font-bold shadow-md"
                : "text-[#faae33]/70 hover:text-[#faae33] hover:bg-[#823513]/40"
            }`}
          >
            <Bot className="h-3.5 w-3.5" /> AI Defense
          </button>
          <button
            onClick={() => handleModeSelect("quarantine")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
              mode === "quarantine"
                ? "bg-[#faae33] text-[#281006] font-bold shadow-md"
                : "text-[#faae33]/70 hover:text-[#faae33] hover:bg-[#823513]/40"
            }`}
          >
            <Shield className="h-3.5 w-3.5" /> Quarantine
          </button>
        </div>

        {/* Live Attack Simulator Vector Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono text-[#faae33]/60 hidden lg:inline-block">Simulate Strike:</span>
          <button
            onClick={() => triggerSimulatedAttack("HNDL Quantum Harvest")}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-[#823513]/60 hover:bg-[#823513] text-[#faae33] border border-[#faae33]/30 transition-all cursor-pointer flex items-center gap-1 active:scale-95 shadow-sm"
          >
            <Zap className="h-3 w-3 text-[#faae33]" /> HNDL Intercept
          </button>
          <button
            onClick={() => triggerSimulatedAttack("SSRF Cloud Probe")}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-[#823513]/60 hover:bg-[#823513] text-[#faae33] border border-[#faae33]/30 transition-all cursor-pointer flex items-center gap-1 active:scale-95 shadow-sm"
          >
            <AlertTriangle className="h-3 w-3 text-red-400" /> SSRF Probe
          </button>
          <button
            onClick={() => triggerSimulatedAttack("Kyber-1024 Decapsulation")}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-[#faae33] hover:brightness-110 text-[#281006] font-bold transition-all cursor-pointer flex items-center gap-1 active:scale-95 shadow-md"
          >
            <Shield className="h-3 w-3" /> Test Shield Deflection
          </button>
        </div>
      </div>
    </div>
  );
};
