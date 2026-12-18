"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Grid,
  Html,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { CampusHotspot } from "@/types/domain";
import { cn } from "@/lib/utils";

export type CampusVibeMode = "morning" | "monsoon" | "golden-hour" | "night-lamp";

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class CampusCanvasErrorBoundary extends Component<
  { children: React.ReactNode; onErrorFallback: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch() {
    this.props.onErrorFallback();
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center p-6 text-center bg-[#17140f] text-[#f3ebdd]">
          <div className="max-w-md space-y-2">
            <p className="font-typewriter text-xs uppercase tracking-wider text-[#d1b36b]">
              3D Renderer Unavailable
            </p>
            <p className="text-sm text-[#e9dfcb]/80">
              Switched to 2D campus directory fallback ({this.state.errorMessage}).
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function CameraTransitionAndFlythroughRig({
  selectedHotspot,
  controlsRef,
  reducedMotion,
  flythroughActive,
  onFlythroughProgress,
  onFlythroughComplete,
}: {
  selectedHotspot: CampusHotspot | null;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  reducedMotion: boolean;
  flythroughActive: boolean;
  onFlythroughProgress?: (progress: number) => void;
  onFlythroughComplete?: () => void;
}) {
  const { camera } = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(-2, 1.5, 4), []);
  const desiredCamVec = useMemo(() => new THREE.Vector3(24, 16, 28), []);
  const transitioningRef = useRef(false);
  const flyProgressRef = useRef(0);

  const flyCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(28, 12, 24),
          new THREE.Vector3(18, 5.2, 10),
          new THREE.Vector3(9.5, 3.2, 10),
          new THREE.Vector3(2.5, 3.0, 10),
          new THREE.Vector3(-4, 5.5, 13),
          new THREE.Vector3(-13, 9, 5),
          new THREE.Vector3(8, 9, -7),
          new THREE.Vector3(10, 11, -22),
          new THREE.Vector3(-14, 13, -20),
          new THREE.Vector3(4, 20, 22),
        ],
        false
      ),
    []
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(14, 1.5, 8),
          new THREE.Vector3(7.5, 2.2, 10),
          new THREE.Vector3(-2, 2.0, 10),
          new THREE.Vector3(-2, 1.6, 10),
          new THREE.Vector3(-2, 2.2, 6),
          new THREE.Vector3(-3, 2.0, -7),
          new THREE.Vector3(-2, 2.0, -7),
          new THREE.Vector3(-1, 2.5, -21),
          new THREE.Vector3(-2, 2.0, -6),
          new THREE.Vector3(-2, 1.5, 4),
        ],
        false
      ),
    []
  );

  useEffect(() => {
    if (flythroughActive) {
      flyProgressRef.current = 0;
      transitioningRef.current = false;
      return;
    }

    if (!selectedHotspot) {
      targetVec.set(-2, 1.5, 2);
      desiredCamVec.set(24, 16, 28);
      transitioningRef.current = true;
      return;
    }

    targetVec.set(
      selectedHotspot.position_x,
      selectedHotspot.position_y,
      selectedHotspot.position_z
    );
    desiredCamVec.set(
      selectedHotspot.camera_x,
      selectedHotspot.camera_y,
      selectedHotspot.camera_z
    );
    transitioningRef.current = true;

    if (reducedMotion) {
      camera.position.copy(desiredCamVec);
      if (controlsRef.current) {
        controlsRef.current.target.copy(targetVec);
        controlsRef.current.update();
      }
      transitioningRef.current = false;
    }
  }, [
    selectedHotspot,
    flythroughActive,
    camera,
    controlsRef,
    desiredCamVec,
    targetVec,
    reducedMotion,
  ]);

  useFrame((_, delta) => {
    if (flythroughActive) {
      const speed = reducedMotion ? 0.08 : 0.045;
      flyProgressRef.current = Math.min(1, flyProgressRef.current + delta * speed);
      const t = flyProgressRef.current;
      const pos = flyCurve.getPointAt(t);
      const look = lookCurve.getPointAt(t);
      camera.position.lerp(pos, 0.12);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(look, 0.12);
        controlsRef.current.update();
      } else {
        camera.lookAt(look);
      }
      onFlythroughProgress?.(t);
      if (t >= 1) {
        onFlythroughComplete?.();
      }
      return;
    }

    if (!transitioningRef.current || reducedMotion) return;
    const step = Math.min(1, delta * 3.0);
    camera.position.lerp(desiredCamVec, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetVec, step);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredCamVec) < 0.08) {
      transitioningRef.current = false;
    }
  });

  return null;
}

function SuppliedCampusGLB({
  url,
  hotspots,
  onSelectHotspot,
}: {
  url: string;
  hotspots: CampusHotspot[];
  onSelectHotspot: (hotspot: CampusHotspot) => void;
}) {
  const gltf = useGLTF(url);

  const nodePositions = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    gltf.scene.traverse((obj) => {
      if (obj.name) {
        const worldPos = new THREE.Vector3();
        obj.getWorldPosition(worldPos);
        map.set(obj.name, [worldPos.x, worldPos.y, worldPos.z]);
      }
    });
    return map;
  }, [gltf.scene]);

  return (
    <group>
      <primitive object={gltf.scene} />
      {hotspots.map((spot) => {
        const boundPos =
          (spot.model_node_name
            ? nodePositions.get(spot.model_node_name)
            : undefined) ?? nodePositions.get(`LOC_${spot.slug}`);
        const pos: [number, number, number] = boundPos ?? [
          spot.position_x,
          spot.position_y,
          spot.position_z,
        ];
        return (
          <mesh
            key={spot.id}
            position={pos}
            onClick={(e) => {
              e.stopPropagation();
              onSelectHotspot(spot);
            }}
          >
            <sphereGeometry args={[0.45, 16, 16]} />
            <meshStandardMaterial color="#b5412f" />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Reusable architectural courtyard massing (clay-model look) referenced from the
 * satellite footprint at 23.2677° N, 77.5090° E.
 */
function CourtyardWingBlock({
  position,
  width,
  depth,
  wingThickness,
  height,
  wallColor,
  roofColor,
  lawnColor,
  isNight,
}: {
  position: [number, number, number];
  width: number;
  depth: number;
  wingThickness: number;
  height: number;
  wallColor: string;
  roofColor: string;
  lawnColor: string;
  isNight: boolean;
}) {
  const halfW = width / 2 - wingThickness / 2;
  const halfD = depth / 2 - wingThickness / 2;
  const innerW = Math.max(1, width - wingThickness * 2);
  const innerD = Math.max(1, depth - wingThickness * 2);

  return (
    <group position={position}>
      {/* North & South Wings */}
      <mesh position={[0, height / 2, -halfD]} castShadow receiveShadow>
        <boxGeometry args={[width, height, wingThickness]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[0, height / 2, halfD]} castShadow receiveShadow>
        <boxGeometry args={[width, height, wingThickness]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      {/* West & East Wings */}
      <mesh position={[-halfW, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wingThickness, height, innerD]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[halfW, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wingThickness, height, innerD]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>

      {/* Terracotta-toned rooftop parapet trim */}
      <mesh position={[0, height + 0.14, -halfD]}>
        <boxGeometry args={[width + 0.2, 0.28, wingThickness + 0.2]} />
        <meshStandardMaterial color={roofColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, height + 0.14, halfD]}>
        <boxGeometry args={[width + 0.2, 0.28, wingThickness + 0.2]} />
        <meshStandardMaterial color={roofColor} roughness={0.85} />
      </mesh>
      <mesh position={[-halfW, height + 0.14, 0]}>
        <boxGeometry args={[wingThickness + 0.2, 0.28, innerD]} />
        <meshStandardMaterial color={roofColor} roughness={0.85} />
      </mesh>
      <mesh position={[halfW, height + 0.14, 0]}>
        <boxGeometry args={[wingThickness + 0.2, 0.28, innerD]} />
        <meshStandardMaterial color={roofColor} roughness={0.85} />
      </mesh>

      {/* Central Courtyard Lawn */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[innerW, innerD]} />
        <meshStandardMaterial color={lawnColor} roughness={0.95} />
      </mesh>

      {/* Warm subtle courtyard light at night */}
      {isNight && (
        <pointLight
          position={[0, 2.2, 0]}
          color="#f2c47c"
          intensity={14}
          distance={18}
          decay={1.8}
        />
      )}
    </group>
  );
}

/**
 * Architectural Greybox Massing grounded in the observed Google Maps satellite
 * footprint (23.2677368, 77.508999) — clearly marked as massing until a full GLB is supplied.
 */
function SatelliteReferencedMassing({ vibe }: { vibe: CampusVibeMode }) {
  const isNight = vibe === "night-lamp";
  const wallColor = isNight ? "#9d9282" : "#dfd5c3";
  const roofColor = isNight ? "#6e3b30" : "#9c4d3b";
  const lawnColor = isNight ? "#2b3d28" : "#5b7748";
  const fieldColor = isNight ? "#1c281a" : "#445c36";
  const roadColor = isNight ? "#2a2824" : "#615b52";

  return (
    <group>
      {/* Campus Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color={isNight ? "#1c1914" : "#cfc4b0"} roughness={0.96} />
      </mesh>

      <Grid
        args={[84, 84]}
        cellSize={2}
        cellThickness={0.4}
        cellColor={isNight ? "#332e26" : "#b9ad99"}
        sectionSize={10}
        sectionThickness={0.8}
        sectionColor={isNight ? "#4f473c" : "#998c77"}
        fadeDistance={65}
        position={[0, 0.005, 0]}
      />

      {/* South-West Agricultural Fields & Channel (observed in satellite view) */}
      <mesh position={[-22, 0.01, 24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[38, 28]} />
        <meshStandardMaterial color={fieldColor} roughness={0.95} />
      </mesh>

      {/* Internal Campus Approach Road & Kokta Bypass East Edge */}
      <mesh position={[15, 0.02, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.5, 58]} />
        <meshStandardMaterial color={roadColor} roughness={0.9} />
      </mesh>
      <mesh position={[2, 0.02, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 3.2]} />
        <meshStandardMaterial color={roadColor} roughness={0.9} />
      </mesh>

      {/* 1. Main Southern Hollow-Courtyard Academic Block (pin location) */}
      <CourtyardWingBlock
        position={[-2, 0, 10]}
        width={18}
        depth={15}
        wingThickness={3.2}
        height={3.6}
        wallColor={wallColor}
        roofColor={roofColor}
        lawnColor={lawnColor}
        isNight={isNight}
      />

      {/* East Entrance Portico with Columns & Arched Cornice */}
      <group position={[8.0, 0, 10]}>
        <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.7, 5.8]} />
          <meshStandardMaterial color={roofColor} roughness={0.82} />
        </mesh>
        {[-2.2, -0.8, 0.8, 2.2].map((zOff, i) => (
          <mesh key={i} position={[0.9, 1.65, zOff]} castShadow>
            <boxGeometry args={[0.38, 3.3, 0.38]} />
            <meshStandardMaterial color={wallColor} roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Inner Quadrangle Paved Cross-Walkways & Central Garden Ring */}
      <mesh position={[-2, 0.06, 10]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.4, 2.1, 24]} />
        <meshStandardMaterial color="#d2c6b2" roughness={0.9} />
      </mesh>
      <mesh position={[-2, 0.055, 10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11, 1.1]} />
        <meshStandardMaterial color="#cbbda7" roughness={0.92} />
      </mesh>
      <mesh position={[-2, 0.055, 10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.1, 8.4]} />
        <meshStandardMaterial color="#cbbda7" roughness={0.92} />
      </mesh>

      {/* Inner Courtyard Colonnade Pillars around the Main Quadrangle */}
      {[-5.2, -2.6, 0, 2.6, 5.2].map((xOff) => (
        <React.Fragment key={`col-ns-${xOff}`}>
          <mesh position={[-2 + xOff, 1.6, 14.1]} castShadow>
            <boxGeometry args={[0.26, 3.2, 0.26]} />
            <meshStandardMaterial color={wallColor} roughness={0.86} />
          </mesh>
          <mesh position={[-2 + xOff, 1.6, 5.9]} castShadow>
            <boxGeometry args={[0.26, 3.2, 0.26]} />
            <meshStandardMaterial color={wallColor} roughness={0.86} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Subtle Tree Massing along Campus Edges & Central Lawn */}
      {[
        [-13, 18],
        [-14, 10],
        [-13, 2],
        [9.5, 17],
        [9.5, 3],
        [-11, -1],
        [7.5, -1],
      ].map(([tx, tz], idx) => (
        <group key={`tree-${idx}`} position={[tx, 0, tz]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.2, 1.7, 7]} />
            <meshStandardMaterial color="#5b4634" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.15, 0]} castShadow>
            <dodecahedronGeometry args={[1.15, 0]} />
            <meshStandardMaterial color={lawnColor} roughness={0.92} />
          </mesh>
        </group>
      ))}

      {/* Open Central Lawn between Southern Quadrangle and Middle Block */}
      <mesh position={[-2, 0.02, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 7]} />
        <meshStandardMaterial color={lawnColor} roughness={0.95} />
      </mesh>

      {/* 2. Middle Courtyard Academic Block */}
      <CourtyardWingBlock
        position={[-2, 0, -7]}
        width={15}
        depth={12}
        wingThickness={2.8}
        height={3.2}
        wallColor={wallColor}
        roofColor={roofColor}
        lawnColor={lawnColor}
        isNight={isNight}
      />

      {/* 3. Northern Double-Courtyard Complex */}
      <CourtyardWingBlock
        position={[-1, 0, -21]}
        width={20}
        depth={11}
        wingThickness={2.8}
        height={3.2}
        wallColor={wallColor}
        roofColor={roofColor}
        lawnColor={lawnColor}
        isNight={isNight}
      />

      {/* Simple Yellow Campus Buses on East Apron (observed in satellite & street view) */}
      {[-12, -8, -4, 4, 8].map((zPos, idx) => (
        <group key={idx} position={[18.8, 0.55, zPos]}>
          <mesh castShadow>
            <boxGeometry args={[1.3, 1.1, 3.2]} />
            <meshStandardMaterial color="#d9a426" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function HotspotPinOverlays({
  hotspots,
  selectedId,
  memoryCounts,
  onSelect,
}: {
  hotspots: CampusHotspot[];
  selectedId: string | null;
  memoryCounts: Record<string, number>;
  onSelect: (spot: CampusHotspot) => void;
}) {
  return (
    <>
      {hotspots.map((spot) => {
        const isSelected = spot.id === selectedId;
        const count = memoryCounts[spot.id] ?? 0;

        return (
          <group
            key={spot.id}
            position={[spot.position_x, spot.position_y, spot.position_z]}
          >
            <mesh
              position={[0, -spot.position_y + 0.08, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[0.55, 0.78, 24]} />
              <meshBasicMaterial
                color={isSelected ? "#f2d04b" : "#b5412f"}
                side={THREE.DoubleSide}
              />
            </mesh>

            <Html center distanceFactor={20} zIndexRange={[10, 0]}>
              <button
                type="button"
                onClick={() => onSelect(spot)}
                className={cn(
                  "px-2.5 py-1.5 rounded-md border text-left shadow-lg transition-all whitespace-nowrap cursor-pointer select-none",
                  isSelected
                    ? "bg-[#b5412f] text-[#f3ebdd] border-[#f3ebdd] scale-105"
                    : "bg-[#17140f]/90 text-[#f3ebdd] border-[#5c554a] hover:border-[#f2d04b]"
                )}
              >
                <span className="block text-[11px] font-medium leading-tight">
                  {spot.name}
                </span>
                <span className="block font-typewriter text-[9px] text-[#f2d04b]">
                  {count} {count === 1 ? "memory" : "memories"}
                </span>
              </button>
            </Html>
          </group>
        );
      })}
    </>
  );
}

function getMoodAtmosphere(vibe: CampusVibeMode, semesterFilter: number | "all") {
  if (vibe === "night-lamp") {
    return {
      bg: "#17140f",
      fogNear: 36,
      fogFar: 95,
      sunPos: [-12, 18, -14] as [number, number, number],
      sunColor: "#9fb3d9",
      sunIntensity: 0.42,
      ambientIntensity: 0.35,
      envPreset: "night" as const,
    };
  }
  if (vibe === "monsoon") {
    return {
      bg: "#87939c",
      fogNear: 30,
      fogFar: 82,
      sunPos: [14, 24, 18] as [number, number, number],
      sunColor: "#dbe6ef",
      sunIntensity: 0.85,
      ambientIntensity: 0.8,
      envPreset: "dawn" as const,
    };
  }
  if (vibe === "golden-hour") {
    return {
      bg: "#d8b48a",
      fogNear: 38,
      fogFar: 100,
      sunPos: [-28, 12, 16] as [number, number, number],
      sunColor: "#ffb86b",
      sunIntensity: 1.45,
      ambientIntensity: 0.65,
      envPreset: "sunset" as const,
    };
  }

  // Morning (modulated subtly by Odd vs Even Semester Time Dial)
  const isOdd = typeof semesterFilter === "number" && semesterFilter % 2 === 1;
  return {
    bg: isOdd ? "#c8d0d6" : "#dfd7c7",
    fogNear: 44,
    fogFar: 115,
    sunPos: isOdd
      ? ([18, 22, 22] as [number, number, number])
      : ([24, 34, 14] as [number, number, number]),
    sunColor: isOdd ? "#ffe8c2" : "#fff7e6",
    sunIntensity: isOdd ? 1.15 : 1.32,
    ambientIntensity: 0.78,
    envPreset: "city" as const,
  };
}

export function CampusWebGLScene({
  campusGlbUrl,
  hotspots,
  selectedHotspot,
  semesterFilter,
  vibe = "morning",
  flythroughActive = false,
  memoryCounts,
  onSelectHotspot,
  onFallbackToStatic,
  onFlythroughProgress,
  onFlythroughComplete,
  onCanvasReady,
  hideOverlays = false,
}: {
  campusGlbUrl: string | null;
  hotspots: CampusHotspot[];
  selectedHotspot: CampusHotspot | null;
  semesterFilter: number | "all";
  vibe?: CampusVibeMode;
  flythroughActive?: boolean;
  memoryCounts: Record<string, number>;
  onSelectHotspot: (spot: CampusHotspot) => void;
  onFallbackToStatic: () => void;
  onFlythroughProgress?: (progress: number) => void;
  onFlythroughComplete?: () => void;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
  hideOverlays?: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const atmosphere = getMoodAtmosphere(vibe, semesterFilter);

  return (
    <CampusCanvasErrorBoundary onErrorFallback={onFallbackToStatic}>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{ preserveDrawingBuffer: true }}
        onCreated={({ gl }) => {
          onCanvasReady?.(gl.domElement);
        }}
        camera={{ position: [24, 16, 28], fov: 45, near: 0.1, far: 250 }}
        className="w-full h-full touch-none"
      >
        <color attach="background" args={[atmosphere.bg]} />
        <fog
          attach="fog"
          args={[atmosphere.bg, atmosphere.fogNear, atmosphere.fogFar]}
        />

        <ambientLight intensity={atmosphere.ambientIntensity} />
        <directionalLight
          position={atmosphere.sunPos}
          color={atmosphere.sunColor}
          intensity={atmosphere.sunIntensity}
          castShadow
        />
        <Environment preset={atmosphere.envPreset} />

        <Suspense fallback={null}>
          {campusGlbUrl ? (
            <SuppliedCampusGLB
              url={campusGlbUrl}
              hotspots={hotspots}
              onSelectHotspot={onSelectHotspot}
            />
          ) : (
            <SatelliteReferencedMassing vibe={vibe} />
          )}
        </Suspense>

        {!hideOverlays && (
          <HotspotPinOverlays
            hotspots={hotspots}
            selectedId={selectedHotspot?.id ?? null}
            memoryCounts={memoryCounts}
            onSelect={onSelectHotspot}
          />
        )}

        <CameraTransitionAndFlythroughRig
          selectedHotspot={selectedHotspot}
          controlsRef={controlsRef}
          reducedMotion={Boolean(reducedMotion)}
          flythroughActive={flythroughActive}
          onFlythroughProgress={onFlythroughProgress}
          onFlythroughComplete={onFlythroughComplete}
        />

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.07}
          minDistance={6}
          maxDistance={68}
          maxPolarAngle={Math.PI / 2 - 0.06}
        />
      </Canvas>
    </CampusCanvasErrorBoundary>
  );
}
