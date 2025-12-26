'use client';

import React, { useState } from 'react';
import {
    IToothRecord,
    ToothStatus,
    getToothColor,
    getToothName,
    getConditionLabel,
    getSurfaceLabel,
    ToothSurface,
    ConditionStatus,
    IToothCondition,
    NumberingSystem,
    getDisplayToothNumber,
} from '@/lib/dental-chart-types';

// Tooth type for different shapes
type ToothType = 'molar' | 'premolar' | 'canine' | 'incisor';

function getToothType(toothNumber: string): ToothType {
    const position = parseInt(toothNumber.charAt(1));
    if (position >= 6) return 'molar';
    if (position >= 4) return 'premolar';
    if (position === 3) return 'canine';
    return 'incisor';
}

// Premium 3D-effect tooth paths with anatomical detail
const getToothPath = (type: ToothType, isUpper: boolean): { outline: string; crown: string; roots: string } => {
    // More anatomically accurate paths
    switch (type) {
        case 'molar':
            return {
                outline: isUpper
                    ? 'M-18,-22 C-20,-18 -22,-5 -20,12 C-18,20 -10,26 0,26 C10,26 18,20 20,12 C22,-5 20,-18 18,-22 C15,-27 5,-27 0,-27 C-5,-27 -15,-27 -18,-22 Z'
                    : 'M-18,22 C-20,18 -22,5 -20,-12 C-18,-20 -10,-26 0,-26 C10,-26 18,-20 20,-12 C22,5 20,18 18,22 C15,27 5,27 0,27 C-5,27 -15,27 -18,22 Z',
                crown: isUpper
                    ? 'M-14,-8 C-14,2 -10,10 0,10 C10,10 14,2 14,-8 C14,-16 10,-20 0,-20 C-10,-20 -14,-16 -14,-8 Z'
                    : 'M-14,8 C-14,-2 -10,-10 0,-10 C10,-10 14,-2 14,8 C14,16 10,20 0,20 C-10,20 -14,16 -14,8 Z',
                roots: isUpper
                    ? 'M-8,12 L-10,22 M0,12 L0,25 M8,12 L10,22'
                    : 'M-8,-12 L-10,-22 M0,-12 L0,-25 M8,-12 L10,-22'
            };
        case 'premolar':
            return {
                outline: isUpper
                    ? 'M-14,-18 C-16,-12 -16,8 -14,16 C-12,22 -6,25 0,25 C6,25 12,22 14,16 C16,8 16,-12 14,-18 C12,-24 6,-25 0,-25 C-6,-25 -12,-24 -14,-18 Z'
                    : 'M-14,18 C-16,12 -16,-8 -14,-16 C-12,-22 -6,-25 0,-25 C6,-25 12,-22 14,-16 C16,-8 16,12 14,18 C12,24 6,25 0,25 C-6,25 -12,24 -14,18 Z',
                crown: isUpper
                    ? 'M-10,-6 C-10,4 -6,10 0,10 C6,10 10,4 10,-6 C10,-14 6,-16 0,-16 C-6,-16 -10,-14 -10,-6 Z'
                    : 'M-10,6 C-10,-4 -6,-10 0,-10 C6,-10 10,-4 10,6 C10,14 6,16 0,16 C-6,16 -10,14 -10,6 Z',
                roots: isUpper ? 'M-4,12 L-4,20 M4,12 L4,20' : 'M-4,-12 L-4,-20 M4,-12 L4,-20'
            };
        case 'canine':
            return {
                outline: isUpper
                    ? 'M-12,-18 C-14,-10 -12,10 -10,18 C-7,26 7,26 10,18 C12,10 14,-10 12,-18 C10,-27 -10,-27 -12,-18 Z'
                    : 'M-12,18 C-14,10 -12,-10 -10,-18 C-7,-26 7,-26 10,-18 C12,-10 14,10 12,18 C10,27 -10,27 -12,18 Z',
                crown: isUpper
                    ? 'M-8,-8 C-8,4 -4,12 0,12 C4,12 8,4 8,-8 C8,-16 4,-18 0,-18 C-4,-18 -8,-16 -8,-8 Z'
                    : 'M-8,8 C-8,-4 -4,-12 0,-12 C4,-12 8,-4 8,8 C8,16 4,18 0,18 C-4,18 -8,16 -8,8 Z',
                roots: isUpper ? 'M0,14 L0,24' : 'M0,-14 L0,-24'
            };
        case 'incisor':
            return {
                outline: isUpper
                    ? 'M-10,-16 C-12,-8 -12,8 -10,16 C-8,24 8,24 10,16 C12,8 12,-8 10,-16 C8,-24 -8,-24 -10,-16 Z'
                    : 'M-10,16 C-12,8 -12,-8 -10,-16 C-8,-24 8,-24 10,-16 C12,-8 12,8 10,16 C8,24 -8,24 -10,16 Z',
                crown: isUpper
                    ? 'M-7,-6 C-7,4 -4,12 0,12 C4,12 7,4 7,-6 C7,-14 4,-16 0,-16 C-4,-16 -7,-14 -7,-6 Z'
                    : 'M-7,6 C-7,-4 -4,-12 0,-12 C4,-12 7,-4 7,6 C7,14 4,16 0,16 C-4,16 -7,14 -7,6 Z',
                roots: isUpper ? 'M0,14 L0,22' : 'M0,-14 L0,-22'
            };
    }
};

interface DentalChartViewerProps {
    teeth: IToothRecord[];
    onToothClick?: (toothNumber: string) => void;
    selectedTooth?: string | null;
    readOnly?: boolean;
    defaultNumberingSystem?: NumberingSystem;
}

// Premium 3D Tooth Component
const Premium3DTooth: React.FC<{
    fdiNumber: string;
    displayNumber: string;
    tooth?: IToothRecord;
    isSelected: boolean;
    onClick?: () => void;
    x: number;
    y: number;
    isUpper: boolean;
}> = ({ fdiNumber, displayNumber, tooth, isSelected, onClick, x, y, isUpper }) => {
    const toothType = getToothType(fdiNumber);
    const baseColor = tooth ? getToothColor(tooth) : '#fefefe';
    const isMissing = tooth?.status === ToothStatus.MISSING;
    const hasConditions = tooth && tooth.conditions.length > 0 && !isMissing;
    const paths = getToothPath(toothType, isUpper);

    const scale = toothType === 'molar' ? 1 : toothType === 'premolar' ? 0.85 : 0.75;
    const uniqueId = `tooth-${fdiNumber}`;

    // Determine fill gradient based on condition
    let gradientStart = '#ffffff';
    let gradientEnd = '#f0f0f0';

    if (baseColor !== '#ffffff' && baseColor !== '#fefefe') {
        gradientStart = baseColor;
        // Slightly darker version for 3D effect
        gradientEnd = baseColor === '#ef4444' ? '#dc2626'
            : baseColor === '#3b82f6' ? '#2563eb'
                : baseColor === '#22c55e' ? '#16a34a'
                    : baseColor === '#f97316' ? '#ea580c'
                        : baseColor === '#9ca3af' ? '#6b7280'
                            : '#e5e5e5';
    }

    return (
        <g
            transform={`translate(${x}, ${y})`}
            onClick={onClick}
            style={{ cursor: onClick ? 'pointer' : 'default' }}
            className="tooth-3d"
        >
            <defs>
                {/* Tooth gradient for 3D effect */}
                <linearGradient id={`${uniqueId}-gradient`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={isMissing ? '#e5e5e5' : gradientStart} />
                    <stop offset="50%" stopColor={isMissing ? '#d4d4d4' : gradientStart} />
                    <stop offset="100%" stopColor={isMissing ? '#a3a3a3' : gradientEnd} />
                </linearGradient>

                {/* Crown highlight gradient */}
                <radialGradient id={`${uniqueId}-highlight`} cx="30%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.6)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>

                {/* Drop shadow filter */}
                <filter id={`${uniqueId}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="1" dy="2" stdDeviation="2" floodOpacity="0.15" />
                </filter>

                {/* Glow for selected */}
                <filter id={`${uniqueId}-glow`} x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feFlood floodColor="#4A90D9" floodOpacity="0.6" />
                    <feComposite in2="blur" operator="in" />
                    <feMerge>
                        <feMergeNode />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            <g
                transform={`scale(${scale})`}
                filter={isSelected ? `url(#${uniqueId}-glow)` : `url(#${uniqueId}-shadow)`}
            >
                {/* Root structure (subtle) */}
                {!isMissing && (
                    <path
                        d={paths.roots}
                        fill="none"
                        stroke="#d4a574"
                        strokeWidth={2}
                        strokeLinecap="round"
                        opacity={0.6}
                    />
                )}

                {/* Main tooth body with gradient */}
                <path
                    d={paths.outline}
                    fill={`url(#${uniqueId}-gradient)`}
                    stroke={isSelected ? '#4A90D9' : isMissing ? '#a3a3a3' : '#cbd5e1'}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                    strokeDasharray={isMissing ? '4,3' : undefined}
                    opacity={isMissing ? 0.5 : 1}
                />

                {/* Crown detail (enamel) */}
                {!isMissing && (
                    <path
                        d={paths.crown}
                        fill={`url(#${uniqueId}-highlight)`}
                        stroke="none"
                        opacity={0.7}
                    />
                )}

                {/* Occlusal surface detail for molars/premolars */}
                {!isMissing && (toothType === 'molar' || toothType === 'premolar') && (
                    <g stroke="#d1d5db" strokeWidth={0.5} fill="none" opacity={0.4}>
                        {toothType === 'molar' ? (
                            <>
                                <line x1={-8} y1={isUpper ? -2 : 2} x2={-8} y2={isUpper ? 4 : -4} />
                                <line x1={0} y1={isUpper ? -4 : 4} x2={0} y2={isUpper ? 4 : -4} />
                                <line x1={8} y1={isUpper ? -2 : 2} x2={8} y2={isUpper ? 4 : -4} />
                            </>
                        ) : (
                            <line x1={0} y1={isUpper ? -3 : 3} x2={0} y2={isUpper ? 3 : -3} />
                        )}
                    </g>
                )}

                {/* Missing tooth X mark */}
                {isMissing && (
                    <g stroke="#9ca3af" strokeWidth={2.5} strokeLinecap="round">
                        <line x1={-10} y1={-10} x2={10} y2={10} />
                        <line x1={10} y1={-10} x2={-10} y2={10} />
                    </g>
                )}
            </g>

            {/* Condition indicator badge */}
            {hasConditions && (
                <g transform={`translate(${scale * 14}, ${scale * -14})`}>
                    <circle
                        r={7}
                        fill={
                            tooth.conditions.some((c) => c.status === ConditionStatus.EXISTING)
                                ? '#ef4444'
                                : tooth.conditions.some((c) => c.status === ConditionStatus.PLANNED)
                                    ? '#22c55e'
                                    : '#3b82f6'
                        }
                        stroke="#fff"
                        strokeWidth={2}
                    />
                    <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#fff"
                        fontSize={8}
                        fontWeight="bold"
                    >
                        {tooth.conditions.length}
                    </text>
                </g>
            )}

            {/* Tooth number label */}
            <text
                x={0}
                y={isUpper ? 38 : -34}
                textAnchor="middle"
                fontSize={10}
                fill={isSelected ? '#4A90D9' : '#64748b'}
                fontWeight={isSelected ? 700 : 500}
                fontFamily="system-ui, -apple-system, sans-serif"
            >
                {displayNumber}
            </text>
        </g>
    );
};

// Premium Legend component
const PremiumChartLegend: React.FC = () => (
    <div className="flex flex-wrap gap-6 justify-center text-sm mt-6 p-5 bg-gradient-to-r from-slate-50 via-white to-slate-50 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-white to-gray-100 border border-gray-200 shadow-sm" />
            <span className="text-slate-600 font-medium">Healthy</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-red-400 to-red-600 shadow-sm" />
            <span className="text-slate-600 font-medium">Problem</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 shadow-sm" />
            <span className="text-slate-600 font-medium">Existing Condition</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 shadow-sm" />
            <span className="text-slate-600 font-medium">Treated</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-green-400 to-green-600 shadow-sm" />
            <span className="text-slate-600 font-medium">Planned</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-gray-200 to-gray-300 border border-dashed border-gray-400" />
            <span className="text-slate-600 font-medium">Missing</span>
        </div>
    </div>
);

export default function DentalChartViewer({
    teeth,
    onToothClick,
    selectedTooth,
    readOnly = false,
    defaultNumberingSystem = 'FDI',
}: DentalChartViewerProps) {
    const [numberingSystem, setNumberingSystem] = useState<NumberingSystem>(defaultNumberingSystem);

    const getToothRecord = (toothNumber: string): IToothRecord | undefined => {
        return teeth.find((t) => t.toothNumber === toothNumber);
    };

    // Upper teeth positions (arch layout)
    const upperTeeth = [
        { num: '18', x: -290, y: 55 }, { num: '17', x: -248, y: 32 }, { num: '16', x: -206, y: 16 },
        { num: '15', x: -164, y: 5 }, { num: '14', x: -124, y: -2 }, { num: '13', x: -84, y: -8 },
        { num: '12', x: -48, y: -12 }, { num: '11', x: -16, y: -14 },
        { num: '21', x: 16, y: -14 }, { num: '22', x: 48, y: -12 }, { num: '23', x: 84, y: -8 },
        { num: '24', x: 124, y: -2 }, { num: '25', x: 164, y: 5 }, { num: '26', x: 206, y: 16 },
        { num: '27', x: 248, y: 32 }, { num: '28', x: 290, y: 55 },
    ];

    // Lower teeth positions - same X and Y offsets as upper teeth
    // The render will subtract the Y offset to create mirror effect
    const lowerTeeth = [
        { num: '38', x: -290, y: 55 }, { num: '37', x: -248, y: 32 }, { num: '36', x: -206, y: 16 },
        { num: '35', x: -164, y: 5 }, { num: '34', x: -124, y: -2 }, { num: '33', x: -84, y: -8 },
        { num: '32', x: -48, y: -12 }, { num: '31', x: -16, y: -14 },
        { num: '41', x: 16, y: -14 }, { num: '42', x: 48, y: -12 }, { num: '43', x: 84, y: -8 },
        { num: '44', x: 124, y: -2 }, { num: '45', x: 164, y: 5 }, { num: '46', x: 206, y: 16 },
        { num: '47', x: 248, y: 32 }, { num: '48', x: 290, y: 55 },
    ];

    return (
        <div className="w-full">
            {/* Numbering System Selector */}
            <div className="mb-4 flex items-center justify-end gap-3">
                <label className="text-sm text-slate-600 font-medium">Numbering:</label>
                <select
                    value={numberingSystem}
                    onChange={(e) => setNumberingSystem(e.target.value as NumberingSystem)}
                    className="px-4 py-2 text-sm border border-slate-200 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer font-medium text-slate-700"
                >
                    <option value="FDI">FDI (International)</option>
                    <option value="Universal">Universal (US)</option>
                </select>
            </div>

            <div className="relative bg-gradient-to-b from-slate-100 via-slate-50 to-white rounded-3xl border border-slate-200 p-8 overflow-hidden shadow-lg">
                {/* Decorative background */}
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute top-0 left-1/4 w-64 h-64 bg-blue-100 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-pink-100 rounded-full blur-3xl" />
                </div>

                <svg
                    viewBox="-380 -300 760 600"
                    className="w-full max-w-5xl mx-auto relative z-10"
                    style={{ minWidth: '700px', minHeight: '500px' }}
                    preserveAspectRatio="xMidYMid meet"
                >
                    <defs>
                        {/* Gum gradient for upper jaw */}
                        <linearGradient id="upperGumGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#fecdd3" />
                            <stop offset="40%" stopColor="#fda4af" />
                            <stop offset="100%" stopColor="#fb7185" />
                        </linearGradient>

                        {/* Gum gradient for lower jaw */}
                        <linearGradient id="lowerGumGradient" x1="0%" y1="100%" x2="0%" y2="0%">
                            <stop offset="0%" stopColor="#fecdd3" />
                            <stop offset="40%" stopColor="#fda4af" />
                            <stop offset="100%" stopColor="#fb7185" />
                        </linearGradient>

                        {/* Inner gum shadow */}
                        <radialGradient id="gumInnerShadow" cx="50%" cy="50%" r="50%">
                            <stop offset="70%" stopColor="transparent" />
                            <stop offset="100%" stopColor="rgba(0,0,0,0.1)" />
                        </radialGradient>

                        {/* Jaw shadow filter */}
                        <filter id="jawShadow" x="-10%" y="-10%" width="120%" height="120%">
                            <feDropShadow dx="0" dy="4" stdDeviation="8" floodOpacity="0.15" />
                        </filter>
                    </defs>

                    {/* Labels */}
                    <text x="0" y="-265" textAnchor="middle" fill="#475569" fontSize="15" fontWeight="600" letterSpacing="0.5">
                        Upper Jaw (Maxilla)
                    </text>
                    <text x="0" y="280" textAnchor="middle" fill="#475569" fontSize="15" fontWeight="600" letterSpacing="0.5">
                        Lower Jaw (Mandible)
                    </text>
                    <text x="-350" y="0" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="500">
                        RIGHT
                    </text>
                    <text x="350" y="0" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="500">
                        LEFT
                    </text>

                    {/* Center divider */}
                    <line x1="0" y1="-245" x2="0" y2="245" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="6,4" />

                    {/* Upper jaw (gum tissue) */}
                    <path
                        d="M-320,-55 Q-345,-120 -295,-175 Q-150,-235 0,-245 Q150,-235 295,-175 Q345,-120 320,-55 Q160,-90 0,-95 Q-160,-90 -320,-55 Z"
                        fill="url(#upperGumGradient)"
                        filter="url(#jawShadow)"
                    />
                    <path
                        d="M-320,-55 Q-345,-120 -295,-175 Q-150,-235 0,-245 Q150,-235 295,-175 Q345,-120 320,-55 Q160,-90 0,-95 Q-160,-90 -320,-55 Z"
                        fill="url(#gumInnerShadow)"
                    />

                    {/* Lower jaw (gum tissue) */}
                    <path
                        d="M-320,55 Q-345,120 -295,175 Q-150,235 0,245 Q150,235 295,175 Q345,120 320,55 Q160,90 0,95 Q-160,90 -320,55 Z"
                        fill="url(#lowerGumGradient)"
                        filter="url(#jawShadow)"
                    />
                    <path
                        d="M-320,55 Q-345,120 -295,175 Q-150,235 0,245 Q150,235 295,175 Q345,120 320,55 Q160,90 0,95 Q-160,90 -320,55 Z"
                        fill="url(#gumInnerShadow)"
                    />

                    {/* Upper teeth */}
                    {upperTeeth.map((t) => {
                        const tooth = getToothRecord(t.num);
                        const displayNum = getDisplayToothNumber(t.num, numberingSystem);
                        return (
                            <Premium3DTooth
                                key={t.num}
                                fdiNumber={t.num}
                                displayNumber={displayNum}
                                tooth={tooth}
                                isSelected={selectedTooth === t.num}
                                onClick={!readOnly && onToothClick ? () => onToothClick(t.num) : undefined}
                                x={t.x}
                                y={-140 + t.y}
                                isUpper={true}
                            />
                        );
                    })}

                    {/* Lower teeth - inverted arch (molars at top, incisors curve down) */}
                    {[
                        { num: '38', x: -260, y: 75 }, { num: '37', x: -225, y: 85 }, { num: '36', x: -190, y: 95 },
                        { num: '35', x: -155, y: 105 }, { num: '34', x: -120, y: 112 }, { num: '33', x: -85, y: 118 },
                        { num: '32', x: -50, y: 122 }, { num: '31', x: -18, y: 125 },
                        { num: '41', x: 18, y: 125 }, { num: '42', x: 50, y: 122 }, { num: '43', x: 85, y: 118 },
                        { num: '44', x: 120, y: 112 }, { num: '45', x: 155, y: 105 }, { num: '46', x: 190, y: 95 },
                        { num: '47', x: 225, y: 85 }, { num: '48', x: 260, y: 75 },
                    ].map((t) => {
                        const tooth = getToothRecord(t.num);
                        const displayNum = getDisplayToothNumber(t.num, numberingSystem);
                        return (
                            <Premium3DTooth
                                key={t.num}
                                fdiNumber={t.num}
                                displayNumber={displayNum}
                                tooth={tooth}
                                isSelected={selectedTooth === t.num}
                                onClick={!readOnly && onToothClick ? () => onToothClick(t.num) : undefined}
                                x={t.x}
                                y={t.y}
                                isUpper={false}
                            />
                        );
                    })}
                </svg>
            </div>

            <PremiumChartLegend />
        </div>
    );
}

// Surface Selector Component
export function SurfaceSelector({
    selectedSurfaces,
    onSurfaceToggle,
    disabled = false,
}: {
    selectedSurfaces: ToothSurface[];
    onSurfaceToggle: (surface: ToothSurface) => void;
    disabled?: boolean;
}) {
    const surfaces: ToothSurface[] = ['M', 'D', 'O', 'B', 'L', 'I'];

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Affected Surfaces</label>
            <div className="flex flex-wrap gap-2">
                {surfaces.map((surface) => (
                    <button
                        key={surface}
                        type="button"
                        onClick={() => !disabled && onSurfaceToggle(surface)}
                        disabled={disabled}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedSurfaces.includes(surface)
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                        title={getSurfaceLabel(surface)}
                    >
                        {surface} - {getSurfaceLabel(surface)}
                    </button>
                ))}
            </div>
        </div>
    );
}

// Tooth Detail Display Component
export function ToothDetail({
    tooth,
    onAddCondition,
    onDeleteCondition,
    readOnly = false,
}: {
    tooth: IToothRecord;
    onAddCondition?: () => void;
    onDeleteCondition?: (conditionId: string) => void;
    readOnly?: boolean;
}) {
    const toothName = getToothName(tooth.toothNumber);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        Tooth #{tooth.toothNumber}
                    </h3>
                    <p className="text-sm text-gray-500">{toothName}</p>
                </div>
                <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${tooth.status === ToothStatus.PRESENT
                        ? 'bg-green-100 text-green-700'
                        : tooth.status === ToothStatus.MISSING
                            ? 'bg-gray-100 text-gray-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                >
                    {tooth.status.charAt(0).toUpperCase() + tooth.status.slice(1)}
                </span>
            </div>

            {tooth.notes && (
                <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">{tooth.notes}</p>
                </div>
            )}

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">Conditions</h4>
                    {!readOnly && onAddCondition && (
                        <button
                            onClick={onAddCondition}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                            + Add Condition
                        </button>
                    )}
                </div>

                {tooth.conditions.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">No conditions recorded</p>
                ) : (
                    <div className="space-y-2">
                        {tooth.conditions.map((condition, idx) => (
                            <ConditionCard
                                key={condition._id?.toString() || idx}
                                condition={condition}
                                onDelete={
                                    !readOnly && onDeleteCondition && condition._id
                                        ? () => onDeleteCondition(condition._id!.toString())
                                        : undefined
                                }
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// Condition Card Component
function ConditionCard({
    condition,
    onDelete,
}: {
    condition: IToothCondition;
    onDelete?: () => void;
}) {
    const statusColors: Record<ConditionStatus, string> = {
        [ConditionStatus.EXISTING]: 'border-l-orange-500',
        [ConditionStatus.TREATED]: 'border-l-blue-500',
        [ConditionStatus.PLANNED]: 'border-l-green-500',
    };

    return (
        <div
            className={`p-3 bg-white border border-gray-200 rounded-lg border-l-4 ${statusColors[condition.status]}`}
        >
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                            {getConditionLabel(condition.type)}
                        </span>
                        <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${condition.status === ConditionStatus.EXISTING
                                ? 'bg-orange-100 text-orange-700'
                                : condition.status === ConditionStatus.TREATED
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-green-100 text-green-700'
                                }`}
                        >
                            {condition.status}
                        </span>
                        <span
                            className={`px-2 py-0.5 rounded text-xs ${condition.severity === 'severe'
                                ? 'bg-red-100 text-red-700'
                                : condition.severity === 'moderate'
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : 'bg-gray-100 text-gray-700'
                                }`}
                        >
                            {condition.severity}
                        </span>
                    </div>
                    {condition.surfaces.length > 0 && (
                        <p className="text-sm text-gray-500 mt-1">
                            Surfaces: {condition.surfaces.map((s) => getSurfaceLabel(s)).join(', ')}
                        </p>
                    )}
                    {condition.notes && (
                        <p className="text-sm text-gray-600 mt-1">{condition.notes}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                        Added: {new Date(condition.addedAt).toLocaleDateString()}
                    </p>
                </div>
                {onDelete && (
                    <button
                        onClick={onDelete}
                        className="text-red-500 hover:text-red-700 text-sm p-1"
                        title="Delete condition"
                    >
                        ×
                    </button>
                )}
            </div>
        </div>
    );
}
