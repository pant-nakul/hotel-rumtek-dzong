'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
    IToothRecord,
    ToothStatus,
    getToothColor,
    ConditionStatus,
    NumberingSystem,
    getDisplayToothNumber,
} from '@/lib/dental-chart-types';

// Simple 3D Tooth as rounded box
function SimpleTooth({
    fdiNumber,
    displayNumber,
    tooth,
    isSelected,
    onClick,
    position,
    isUpper,
    size = [0.5, 0.8, 0.4],
}: {
    fdiNumber: string;
    displayNumber: string;
    tooth?: IToothRecord;
    isSelected: boolean;
    onClick?: () => void;
    position: [number, number, number];
    isUpper: boolean;
    size?: [number, number, number];
}) {
    const meshRef = useRef<THREE.Mesh>(null);
    const [hovered, setHovered] = useState(false);
    const isMissing = tooth?.status === ToothStatus.MISSING;
    const baseColor = tooth ? getToothColor(tooth) : '#fefefe';
    const hasConditions = tooth && tooth.conditions.length > 0 && !isMissing;

    useFrame(() => {
        if (meshRef.current) {
            const targetScale = hovered || isSelected ? 1.08 : 1;
            meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.15);
        }
    });

    const color = isMissing ? '#d1d5db' : (baseColor === '#ffffff' || baseColor === '#fefefe' ? '#fafaf9' : baseColor);

    return (
        <group position={position}>
            <RoundedBox
                ref={meshRef}
                args={size}
                radius={0.08}
                smoothness={4}
                onClick={(e) => {
                    e.stopPropagation();
                    onClick?.();
                }}
                onPointerOver={(e) => {
                    e.stopPropagation();
                    setHovered(true);
                    document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                    setHovered(false);
                    document.body.style.cursor = 'default';
                }}
                castShadow
                receiveShadow
            >
                <meshStandardMaterial
                    color={color}
                    emissive={isSelected ? '#4A90D9' : hovered ? '#7EC8E3' : '#000000'}
                    emissiveIntensity={isSelected ? 0.35 : hovered ? 0.15 : 0}
                    roughness={0.25}
                    metalness={0.02}
                    transparent={isMissing}
                    opacity={isMissing ? 0.35 : 1}
                />
            </RoundedBox>

            {/* Missing X indicator */}
            {isMissing && (
                <Text
                    position={[0, 0, 0.25]}
                    fontSize={0.4}
                    color="#9ca3af"
                    anchorX="center"
                    anchorY="middle"
                    fontWeight="bold"
                >
                    ✕
                </Text>
            )}

            {/* Condition badge */}
            {hasConditions && (
                <mesh position={[0.2, isUpper ? -0.5 : 0.5, 0.2]}>
                    <sphereGeometry args={[0.1, 16, 16]} />
                    <meshStandardMaterial
                        color={
                            tooth.conditions.some((c) => c.status === ConditionStatus.EXISTING)
                                ? '#ef4444'
                                : tooth.conditions.some((c) => c.status === ConditionStatus.PLANNED)
                                    ? '#22c55e'
                                    : '#3b82f6'
                        }
                        emissive={
                            tooth.conditions.some((c) => c.status === ConditionStatus.EXISTING)
                                ? '#ef4444'
                                : tooth.conditions.some((c) => c.status === ConditionStatus.PLANNED)
                                    ? '#22c55e'
                                    : '#3b82f6'
                        }
                        emissiveIntensity={0.5}
                    />
                </mesh>
            )}

            {/* Tooth number */}
            <Text
                position={[0, isUpper ? 0.6 : -0.6, 0]}
                fontSize={0.2}
                color={isSelected ? '#4A90D9' : '#64748b'}
                anchorX="center"
                anchorY="middle"
                fontWeight={isSelected ? 'bold' : 'normal'}
            >
                {displayNumber}
            </Text>
        </group>
    );
}

// Simple U-shaped gum
function SimpleGum({ isUpper }: { isUpper: boolean }) {
    const yPos = isUpper ? 0.6 : -0.6;

    return (
        <group position={[0, yPos, 0]}>
            {/* Main gum bar - curved using multiple segments */}
            {[-3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2].map((x, i) => {
                const z = Math.abs(x) * 0.15; // Slight curve
                return (
                    <RoundedBox
                        key={i}
                        args={[0.9, 0.3, 0.8]}
                        radius={0.08}
                        smoothness={4}
                        position={[x, 0, z]}
                    >
                        <meshStandardMaterial
                            color={isUpper ? '#fda4af' : '#fb7185'}
                            roughness={0.6}
                            metalness={0}
                        />
                    </RoundedBox>
                );
            })}
        </group>
    );
}

// Scene with teeth arranged in arch
function DentalScene({
    teeth,
    onToothClick,
    selectedTooth,
    numberingSystem,
}: {
    teeth: IToothRecord[];
    onToothClick?: (toothNumber: string) => void;
    selectedTooth?: string | null;
    numberingSystem: NumberingSystem;
}) {
    const getToothRecord = (toothNumber: string): IToothRecord | undefined => {
        return teeth.find((t) => t.toothNumber === toothNumber);
    };

    // Tooth positions - arch curves INWARD (incisors at front, molars curve back)
    // Upper teeth: 18-11 (right), 21-28 (left)
    const upperTeeth = [
        { num: '18', x: -3.5, z: -0.6, size: [0.6, 0.75, 0.5] as [number, number, number] },
        { num: '17', x: -2.9, z: -0.45, size: [0.55, 0.75, 0.45] as [number, number, number] },
        { num: '16', x: -2.35, z: -0.3, size: [0.55, 0.75, 0.45] as [number, number, number] },
        { num: '15', x: -1.85, z: -0.2, size: [0.45, 0.7, 0.4] as [number, number, number] },
        { num: '14', x: -1.4, z: -0.12, size: [0.45, 0.7, 0.4] as [number, number, number] },
        { num: '13', x: -0.95, z: -0.06, size: [0.4, 0.85, 0.35] as [number, number, number] },
        { num: '12', x: -0.55, z: -0.02, size: [0.35, 0.7, 0.3] as [number, number, number] },
        { num: '11', x: -0.22, z: 0, size: [0.4, 0.75, 0.3] as [number, number, number] },
        { num: '21', x: 0.22, z: 0, size: [0.4, 0.75, 0.3] as [number, number, number] },
        { num: '22', x: 0.55, z: -0.02, size: [0.35, 0.7, 0.3] as [number, number, number] },
        { num: '23', x: 0.95, z: -0.06, size: [0.4, 0.85, 0.35] as [number, number, number] },
        { num: '24', x: 1.4, z: -0.12, size: [0.45, 0.7, 0.4] as [number, number, number] },
        { num: '25', x: 1.85, z: -0.2, size: [0.45, 0.7, 0.4] as [number, number, number] },
        { num: '26', x: 2.35, z: -0.3, size: [0.55, 0.75, 0.45] as [number, number, number] },
        { num: '27', x: 2.9, z: -0.45, size: [0.55, 0.75, 0.45] as [number, number, number] },
        { num: '28', x: 3.5, z: -0.6, size: [0.6, 0.75, 0.5] as [number, number, number] },
    ];

    // Lower teeth: 38-31 (left), 41-48 (right)
    const lowerTeeth = [
        { num: '38', x: -3.4, z: -0.55, size: [0.55, 0.7, 0.45] as [number, number, number] },
        { num: '37', x: -2.85, z: -0.4, size: [0.5, 0.7, 0.42] as [number, number, number] },
        { num: '36', x: -2.35, z: -0.28, size: [0.5, 0.7, 0.42] as [number, number, number] },
        { num: '35', x: -1.88, z: -0.18, size: [0.42, 0.65, 0.35] as [number, number, number] },
        { num: '34', x: -1.45, z: -0.1, size: [0.42, 0.65, 0.35] as [number, number, number] },
        { num: '33', x: -1.02, z: -0.04, size: [0.35, 0.75, 0.3] as [number, number, number] },
        { num: '32', x: -0.65, z: -0.01, size: [0.3, 0.6, 0.25] as [number, number, number] },
        { num: '31', x: -0.35, z: 0, size: [0.28, 0.6, 0.25] as [number, number, number] },
        { num: '41', x: 0.35, z: 0, size: [0.28, 0.6, 0.25] as [number, number, number] },
        { num: '42', x: 0.65, z: -0.01, size: [0.3, 0.6, 0.25] as [number, number, number] },
        { num: '43', x: 1.02, z: -0.04, size: [0.35, 0.75, 0.3] as [number, number, number] },
        { num: '44', x: 1.45, z: -0.1, size: [0.42, 0.65, 0.35] as [number, number, number] },
        { num: '45', x: 1.88, z: -0.18, size: [0.42, 0.65, 0.35] as [number, number, number] },
        { num: '46', x: 2.35, z: -0.28, size: [0.5, 0.7, 0.42] as [number, number, number] },
        { num: '47', x: 2.85, z: -0.4, size: [0.5, 0.7, 0.42] as [number, number, number] },
        { num: '48', x: 3.4, z: -0.55, size: [0.55, 0.7, 0.45] as [number, number, number] },
    ];

    return (
        <>
            {/* Lighting */}
            <ambientLight intensity={0.7} />
            <directionalLight position={[5, 10, 5]} intensity={0.9} castShadow />
            <directionalLight position={[-3, 8, -3]} intensity={0.4} />
            <pointLight position={[0, 5, 0]} intensity={0.3} />

            {/* Labels */}
            <Text position={[0, 3.2, 0]} fontSize={0.35} color="#475569" anchorX="center">
                Upper Jaw (Maxilla)
            </Text>
            <Text position={[0, -3.2, 0]} fontSize={0.35} color="#475569" anchorX="center">
                Lower Jaw (Mandible)
            </Text>
            <Text position={[-4.5, 0, 0]} fontSize={0.25} color="#94a3b8" anchorX="center">
                RIGHT
            </Text>
            <Text position={[4.5, 0, 0]} fontSize={0.25} color="#94a3b8" anchorX="center">
                LEFT
            </Text>

            {/* Upper Gum - moved up, curves inward */}
            <group position={[0, 1.6, 0]}>
                {[-3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2].map((x, i) => {
                    const z = -Math.abs(x) * 0.15; // Negative to curve inward
                    return (
                        <RoundedBox
                            key={`upper-gum-${i}`}
                            args={[0.9, 0.3, 0.8]}
                            radius={0.08}
                            smoothness={4}
                            position={[x, 0, z]}
                        >
                            <meshStandardMaterial color="#fda4af" roughness={0.6} metalness={0} />
                        </RoundedBox>
                    );
                })}
            </group>

            {/* Lower Gum - moved down, curves inward */}
            <group position={[0, -1.6, 0]}>
                {[-3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2].map((x, i) => {
                    const z = -Math.abs(x) * 0.15; // Negative to curve inward
                    return (
                        <RoundedBox
                            key={`lower-gum-${i}`}
                            args={[0.9, 0.3, 0.8]}
                            radius={0.08}
                            smoothness={4}
                            position={[x, 0, z]}
                        >
                            <meshStandardMaterial color="#fb7185" roughness={0.6} metalness={0} />
                        </RoundedBox>
                    );
                })}
            </group>

            {/* Upper teeth - positioned at y=1 */}
            {upperTeeth.map((t) => (
                <SimpleTooth
                    key={t.num}
                    fdiNumber={t.num}
                    displayNumber={getDisplayToothNumber(t.num, numberingSystem)}
                    tooth={getToothRecord(t.num)}
                    isSelected={selectedTooth === t.num}
                    onClick={() => onToothClick?.(t.num)}
                    position={[t.x, 1, t.z]}
                    isUpper={true}
                    size={t.size}
                />
            ))}

            {/* Lower teeth - positioned at y=-1 */}
            {lowerTeeth.map((t) => (
                <SimpleTooth
                    key={t.num}
                    fdiNumber={t.num}
                    displayNumber={getDisplayToothNumber(t.num, numberingSystem)}
                    tooth={getToothRecord(t.num)}
                    isSelected={selectedTooth === t.num}
                    onClick={() => onToothClick?.(t.num)}
                    position={[t.x, -1, t.z]}
                    isUpper={false}
                    size={t.size}
                />
            ))}

            {/* Orbit controls */}
            <OrbitControls
                enablePan={false}
                minDistance={5}
                maxDistance={14}
                minPolarAngle={0}
                maxPolarAngle={Math.PI / 2}
                target={[0, 0, 0]}
            />
        </>
    );
}

// Main component
interface DentalChart3DProps {
    teeth: IToothRecord[];
    onToothClick?: (toothNumber: string) => void;
    selectedTooth?: string | null;
    numberingSystem?: NumberingSystem;
}

export default function DentalChart3D({
    teeth,
    onToothClick,
    selectedTooth,
    numberingSystem = 'FDI',
}: DentalChart3DProps) {
    return (
        <div className="w-full h-[500px] bg-gradient-to-b from-slate-100 to-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg relative">
            <Canvas
                shadows
                camera={{ position: [0, 6, 6], fov: 50 }}
                gl={{ antialias: true }}
            >
                <color attach="background" args={['#f8fafc']} />
                <DentalScene
                    teeth={teeth}
                    onToothClick={onToothClick}
                    selectedTooth={selectedTooth}
                    numberingSystem={numberingSystem}
                />
            </Canvas>

            {/* Controls hint */}
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs text-slate-600 shadow-sm border border-slate-100">
                <span className="font-medium">Controls:</span> Drag to rotate • Scroll to zoom
            </div>

            {/* Legend */}
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-xs shadow-sm border border-slate-100 space-y-1.5">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-[#fafaf9] border border-gray-300"></div>
                    <span className="text-slate-600">Healthy</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-red-500"></div>
                    <span className="text-slate-600">Problem</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-blue-500"></div>
                    <span className="text-slate-600">Treated</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-green-500"></div>
                    <span className="text-slate-600">Planned</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-gray-300 border border-dashed border-gray-400"></div>
                    <span className="text-slate-600">Missing</span>
                </div>
            </div>

            {/* Beta badge */}
            <div className="absolute top-4 left-4 bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                3D Preview (Beta)
            </div>
        </div>
    );
}
