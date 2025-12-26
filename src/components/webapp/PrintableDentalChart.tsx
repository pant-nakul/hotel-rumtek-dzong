'use client';

import React, { forwardRef } from 'react';
import {
    IToothRecord,
    ToothStatus,
    getToothColor,
    getToothName,
    ConditionStatus,
    getConditionLabel,
    getSurfaceLabel,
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

// Realistic tooth SVG paths
const getToothPath = (type: ToothType, isUpper: boolean): string => {
    switch (type) {
        case 'molar':
            return isUpper
                ? 'M-16,-20 C-18,-15 -18,5 -16,15 C-14,22 -8,25 0,25 C8,25 14,22 16,15 C18,5 18,-15 16,-20 C14,-25 8,-25 0,-25 C-8,-25 -14,-25 -16,-20 Z M-8,-5 L-8,5 M0,-8 L0,8 M8,-5 L8,5'
                : 'M-16,20 C-18,15 -18,-5 -16,-15 C-14,-22 -8,-25 0,-25 C8,-25 14,-22 16,-15 C18,-5 18,15 16,20 C14,25 8,25 0,25 C-8,25 -14,25 -16,20 Z M-8,-5 L-8,5 M0,-8 L0,8 M8,-5 L8,5';
        case 'premolar':
            return isUpper
                ? 'M-12,-18 C-14,-12 -14,8 -12,16 C-10,22 -5,24 0,24 C5,24 10,22 12,16 C14,8 14,-12 12,-18 C10,-22 5,-24 0,-24 C-5,-24 -10,-22 -12,-18 Z M0,-5 L0,8'
                : 'M-12,18 C-14,12 -14,-8 -12,-16 C-10,-22 -5,-24 0,-24 C5,-24 10,-22 12,-16 C14,-8 14,12 12,18 C10,22 5,24 0,24 C-5,24 -10,22 -12,18 Z M0,-5 L0,8';
        case 'canine':
            return isUpper
                ? 'M-10,-20 C-12,-10 -10,10 -8,18 C-5,24 5,24 8,18 C10,10 12,-10 10,-20 C8,-26 -8,-26 -10,-20 Z'
                : 'M-10,20 C-12,10 -10,-10 -8,-18 C-5,-24 5,-24 8,-18 C10,-10 12,10 10,20 C8,26 -8,26 -10,20 Z';
        case 'incisor':
            return isUpper
                ? 'M-8,-18 C-10,-10 -10,10 -8,18 C-5,24 5,24 8,18 C10,10 10,-10 8,-18 C6,-24 -6,-24 -8,-18 Z'
                : 'M-8,18 C-10,10 -10,-10 -8,-18 C-5,-24 5,-24 8,-18 C10,-10 10,10 8,18 C6,24 -6,24 -8,18 Z';
    }
};

interface PrintableToothProps {
    fdiNumber: string;
    displayNumber: string;
    tooth?: IToothRecord;
    x: number;
    y: number;
    isUpper: boolean;
}

const PrintableTooth: React.FC<PrintableToothProps> = ({
    fdiNumber,
    displayNumber,
    tooth,
    x,
    y,
    isUpper,
}) => {
    const toothType = getToothType(fdiNumber);
    const fillColor = tooth ? getToothColor(tooth) : '#fefefe';
    const isMissing = tooth?.status === ToothStatus.MISSING;
    const hasConditions = tooth && tooth.conditions.length > 0 && !isMissing;
    const scale = toothType === 'molar' ? 1 : toothType === 'premolar' ? 0.85 : 0.75;

    return (
        <g transform={`translate(${x}, ${y})`}>
            <g transform={`rotate(${isUpper ? 0 : 180}) scale(${scale})`}>
                <path
                    d={getToothPath(toothType, isUpper)}
                    fill={isMissing ? '#f3f4f6' : fillColor}
                    stroke={isMissing ? '#d1d5db' : '#9ca3af'}
                    strokeWidth={1}
                    strokeDasharray={isMissing ? '3,2' : undefined}
                    opacity={isMissing ? 0.4 : 1}
                />
                {isMissing && (
                    <>
                        <line x1={-10} y1={-10} x2={10} y2={10} stroke="#9ca3af" strokeWidth={1.5} />
                        <line x1={10} y1={-10} x2={-10} y2={10} stroke="#9ca3af" strokeWidth={1.5} />
                    </>
                )}
            </g>
            {hasConditions && (
                <circle
                    cx={12}
                    cy={-12}
                    r={5}
                    fill={
                        tooth.conditions.some((c) => c.status === ConditionStatus.EXISTING)
                            ? '#ef4444'
                            : tooth.conditions.some((c) => c.status === ConditionStatus.PLANNED)
                                ? '#22c55e'
                                : '#3b82f6'
                    }
                    stroke="#fff"
                    strokeWidth={1.5}
                />
            )}
            <text
                x={0}
                y={isUpper ? 32 : -28}
                textAnchor="middle"
                fontSize={8}
                fill="#6b7280"
            >
                {displayNumber}
            </text>
        </g>
    );
};

interface Patient {
    name: string;
    mobileNumber?: string;
    email?: string;
}

interface PrintableDentalChartProps {
    teeth: IToothRecord[];
    patient: Patient;
    numberingSystem: NumberingSystem;
    lastUpdated?: string;
    updatedBy?: string;
}

const PrintableDentalChart = forwardRef<HTMLDivElement, PrintableDentalChartProps>(
    ({ teeth, patient, numberingSystem, lastUpdated, updatedBy }, ref) => {
        const getToothRecord = (toothNumber: string): IToothRecord | undefined => {
            return teeth.find((t) => t.toothNumber === toothNumber);
        };

        // Upper teeth positions
        const upperTeeth = [
            { num: '18', x: -280, y: 50 }, { num: '17', x: -240, y: 30 }, { num: '16', x: -200, y: 15 },
            { num: '15', x: -160, y: 5 }, { num: '14', x: -120, y: -2 }, { num: '13', x: -80, y: -8 },
            { num: '12', x: -45, y: -12 }, { num: '11', x: -15, y: -14 },
            { num: '21', x: 15, y: -14 }, { num: '22', x: 45, y: -12 }, { num: '23', x: 80, y: -8 },
            { num: '24', x: 120, y: -2 }, { num: '25', x: 160, y: 5 }, { num: '26', x: 200, y: 15 },
            { num: '27', x: 240, y: 30 }, { num: '28', x: 280, y: 50 },
        ];

        // Lower teeth positions (mirroring upper)
        const lowerTeeth = [
            { num: '38', x: -280, y: 50 }, { num: '37', x: -240, y: 30 }, { num: '36', x: -200, y: 15 },
            { num: '35', x: -160, y: 5 }, { num: '34', x: -120, y: -2 }, { num: '33', x: -80, y: -8 },
            { num: '32', x: -45, y: -12 }, { num: '31', x: -15, y: -14 },
            { num: '41', x: 15, y: -14 }, { num: '42', x: 45, y: -12 }, { num: '43', x: 80, y: -8 },
            { num: '44', x: 120, y: -2 }, { num: '45', x: 160, y: 5 }, { num: '46', x: 200, y: 15 },
            { num: '47', x: 240, y: 30 }, { num: '48', x: 280, y: 50 },
        ];

        // Count conditions for summary
        const conditionSummary = teeth.reduce(
            (acc, tooth) => {
                tooth.conditions.forEach((condition) => {
                    if (condition.status === ConditionStatus.EXISTING) acc.existing++;
                    if (condition.status === ConditionStatus.TREATED) acc.treated++;
                    if (condition.status === ConditionStatus.PLANNED) acc.planned++;
                });
                if (tooth.status === ToothStatus.MISSING) acc.missing++;
                return acc;
            },
            { existing: 0, treated: 0, planned: 0, missing: 0 }
        );

        // Get teeth with conditions for detail list
        const teethWithConditions = teeth.filter((t) => t.conditions.length > 0);

        return (
            <div ref={ref} className="print-container bg-white p-8" style={{ width: '210mm', minHeight: '297mm' }}>
                {/* Header */}
                <div className="border-b-2 border-gray-200 pb-4 mb-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Dental Chart Report</h1>
                            <p className="text-gray-500 mt-1">SmileSure Dental Clinic</p>
                        </div>
                        <div className="text-right text-sm text-gray-600">
                            <p>Date: {new Date().toLocaleDateString()}</p>
                            {lastUpdated && <p>Last Updated: {new Date(lastUpdated).toLocaleDateString()}</p>}
                            {updatedBy && <p>Updated By: {updatedBy}</p>}
                        </div>
                    </div>
                </div>

                {/* Patient Info */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-2">Patient Information</h2>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                            <span className="text-gray-500">Name:</span>
                            <span className="ml-2 font-medium">{patient.name}</span>
                        </div>
                        {patient.mobileNumber && (
                            <div>
                                <span className="text-gray-500">Phone:</span>
                                <span className="ml-2 font-medium">{patient.mobileNumber}</span>
                            </div>
                        )}
                        {patient.email && (
                            <div>
                                <span className="text-gray-500">Email:</span>
                                <span className="ml-2 font-medium">{patient.email}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="p-3 bg-orange-50 rounded-lg border border-orange-100 text-center">
                        <p className="text-xl font-bold text-orange-600">{conditionSummary.existing}</p>
                        <p className="text-xs text-orange-700">Active Conditions</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-center">
                        <p className="text-xl font-bold text-blue-600">{conditionSummary.treated}</p>
                        <p className="text-xs text-blue-700">Treated</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg border border-green-100 text-center">
                        <p className="text-xl font-bold text-green-600">{conditionSummary.planned}</p>
                        <p className="text-xs text-green-700">Planned</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-center">
                        <p className="text-xl font-bold text-gray-600">{conditionSummary.missing}</p>
                        <p className="text-xs text-gray-700">Missing</p>
                    </div>
                </div>

                {/* Dental Chart SVG */}
                <div className="border border-gray-200 rounded-lg p-4 mb-6">
                    <svg viewBox="-350 -250 700 500" className="w-full" style={{ maxHeight: '300px' }}>
                        <defs>
                            <linearGradient id="printJawGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#fce7f3" stopOpacity="0.3" />
                                <stop offset="100%" stopColor="#fbcfe8" stopOpacity="0.3" />
                            </linearGradient>
                        </defs>

                        {/* Labels */}
                        <text x="0" y="-210" textAnchor="middle" fill="#64748b" fontSize="12" fontWeight="500">
                            Upper Jaw (Maxilla)
                        </text>
                        <text x="0" y="225" textAnchor="middle" fill="#64748b" fontSize="12" fontWeight="500">
                            Lower Jaw (Mandible)
                        </text>
                        <text x="-320" y="0" textAnchor="middle" fill="#94a3b8" fontSize="10">Right</text>
                        <text x="320" y="0" textAnchor="middle" fill="#94a3b8" fontSize="10">Left</text>

                        {/* Center divider */}
                        <line x1="0" y1="-190" x2="0" y2="190" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="6,3" />

                        {/* Upper jaw outline */}
                        <path
                            d="M-300,-40 Q-320,-100 -270,-150 Q-140,-190 0,-200 Q140,-190 270,-150 Q320,-100 300,-40 Q140,-70 0,-75 Q-140,-70 -300,-40 Z"
                            fill="url(#printJawGradient)"
                            stroke="#f9a8d4"
                            strokeWidth="1"
                        />

                        {/* Lower jaw outline */}
                        <path
                            d="M-300,40 Q-320,100 -270,150 Q-140,190 0,200 Q140,190 270,150 Q320,100 300,40 Q140,70 0,75 Q-140,70 -300,40 Z"
                            fill="url(#printJawGradient)"
                            stroke="#f9a8d4"
                            strokeWidth="1"
                        />

                        {/* Upper teeth */}
                        {upperTeeth.map((t) => (
                            <PrintableTooth
                                key={t.num}
                                fdiNumber={t.num}
                                displayNumber={getDisplayToothNumber(t.num, numberingSystem)}
                                tooth={getToothRecord(t.num)}
                                x={t.x}
                                y={-120 + t.y}
                                isUpper={true}
                            />
                        ))}

                        {/* Lower teeth */}
                        {lowerTeeth.map((t) => (
                            <PrintableTooth
                                key={t.num}
                                fdiNumber={t.num}
                                displayNumber={getDisplayToothNumber(t.num, numberingSystem)}
                                tooth={getToothRecord(t.num)}
                                x={t.x}
                                y={120 + t.y}
                                isUpper={false}
                            />
                        ))}
                    </svg>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 justify-center text-xs mb-6 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full bg-white border border-gray-300" />
                        <span>Healthy</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full bg-red-500" />
                        <span>Problem</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full bg-orange-500" />
                        <span>Existing</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full bg-blue-500" />
                        <span>Treated</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full bg-green-500" />
                        <span>Planned</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full bg-gray-200 border border-dashed border-gray-400" />
                        <span>Missing</span>
                    </div>
                </div>

                {/* Condition Details */}
                {teethWithConditions.length > 0 && (
                    <div className="border-t border-gray-200 pt-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Condition Details</h3>
                        <div className="space-y-3">
                            {teethWithConditions.map((tooth) => (
                                <div key={tooth.toothNumber} className="text-sm border-l-4 border-gray-200 pl-3">
                                    <p className="font-medium text-gray-900">
                                        Tooth #{getDisplayToothNumber(tooth.toothNumber, numberingSystem)} - {getToothName(tooth.toothNumber)}
                                    </p>
                                    {tooth.conditions.map((condition, idx) => (
                                        <div key={idx} className="ml-4 mt-1 text-gray-600">
                                            <span className={`inline-block px-2 py-0.5 rounded text-xs mr-2 ${condition.status === ConditionStatus.EXISTING
                                                    ? 'bg-orange-100 text-orange-700'
                                                    : condition.status === ConditionStatus.TREATED
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-green-100 text-green-700'
                                                }`}>
                                                {condition.status}
                                            </span>
                                            <span>{getConditionLabel(condition.type)}</span>
                                            {condition.surfaces.length > 0 && (
                                                <span className="text-gray-400 ml-2">
                                                    ({condition.surfaces.map((s) => getSurfaceLabel(s)).join(', ')})
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="mt-8 pt-4 border-t border-gray-200 text-center text-xs text-gray-400">
                    <p>Generated on {new Date().toLocaleString()} • SmileSure Dental Clinic</p>
                    <p>Numbering System: {numberingSystem === 'FDI' ? 'FDI (International)' : 'Universal (US)'}</p>
                </div>
            </div>
        );
    }
);

PrintableDentalChart.displayName = 'PrintableDentalChart';

export default PrintableDentalChart;
