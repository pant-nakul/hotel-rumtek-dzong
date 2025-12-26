'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useReactToPrint } from 'react-to-print';
import dynamic from 'next/dynamic';
import {
    ArrowLeft,
    Loader2,
    AlertCircle,
    Printer,
    User,
    Phone,
    Mail,
    Box,
    Grid2X2,
} from 'lucide-react';
import DentalChartViewer from '@/components/webapp/DentalChartViewer';
import ToothDetailModal from '@/components/webapp/ToothDetailModal';
import PrintableDentalChart from '@/components/webapp/PrintableDentalChart';
import { IToothRecord, NumberingSystem } from '@/lib/dental-chart-types';
import { toast } from 'sonner';

// Dynamically import 3D chart for code splitting - preload in background
const DentalChart3D = dynamic(() => import('@/components/webapp/DentalChart3D'), {
    loading: () => (
        <div className="w-full h-[500px] bg-slate-100 rounded-2xl flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-[#4A90D9] animate-spin" />
        </div>
    ),
    ssr: false, // Three.js requires client-side rendering
});

interface Patient {
    _id: string;
    name: string;
    mobileNumber?: string;
    email?: string;
}

interface DentalChartData {
    _id: string;
    patientId: string;
    teeth: IToothRecord[];
    lastUpdatedBy?: { _id: string; name: string };
    updatedAt: string;
    patient: Patient;
}

export default function PatientDentalChartPage() {
    const params = useParams();
    const router = useRouter();
    const patientId = params.id as string;
    const printRef = useRef<HTMLDivElement>(null);

    const [dentalChart, setDentalChart] = useState<DentalChartData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedToothNumber, setSelectedToothNumber] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [numberingSystem, setNumberingSystem] = useState<NumberingSystem>('FDI');
    const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
    const [is3DPreloaded, setIs3DPreloaded] = useState(false);

    // Preload 3D component in background after 2D renders
    useEffect(() => {
        if (!is3DPreloaded && dentalChart) {
            // Preload the 3D module after a short delay
            const timer = setTimeout(() => {
                import('@/components/webapp/DentalChart3D').then(() => {
                    setIs3DPreloaded(true);
                });
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [is3DPreloaded, dentalChart]);

    const fetchDentalChart = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`/api/patients/${patientId}/dental-chart`);
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to fetch dental chart');
            }

            const data = await response.json();
            setDentalChart(data.data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    }, [patientId]);

    useEffect(() => {
        if (patientId) {
            fetchDentalChart();
        }
    }, [patientId, fetchDentalChart]);

    const handleToothClick = (toothNumber: string) => {
        setSelectedToothNumber(toothNumber);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedToothNumber(null);
    };

    const handleConditionAdded = () => {
        toast.success('Condition added successfully');
        fetchDentalChart();
    };

    const handleConditionDeleted = () => {
        toast.success('Condition removed successfully');
        fetchDentalChart();
    };

    const handleToothUpdated = () => {
        toast.success('Tooth status updated successfully');
        fetchDentalChart();
    };

    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Dental_Chart_${dentalChart?.patient?.name?.replace(/\s+/g, '_') || 'Patient'}`,
    });

    const selectedTooth = dentalChart?.teeth.find(
        (t) => t.toothNumber === selectedToothNumber
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-[#4A90D9] animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-4xl mx-auto">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Back
                    </button>
                    <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-center gap-3">
                        <AlertCircle className="w-6 h-6 text-red-500" />
                        <p className="text-red-700">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Back to Dental Charts
                    </button>

                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                                    Dental Chart
                                </h1>
                                {dentalChart?.patient && (
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <User className="w-4 h-4" />
                                            <span className="font-medium">
                                                {dentalChart.patient.name}
                                            </span>
                                        </div>
                                        {dentalChart.patient.mobileNumber && (
                                            <div className="flex items-center gap-2 text-gray-500 text-sm">
                                                <Phone className="w-4 h-4" />
                                                <span>{dentalChart.patient.mobileNumber}</span>
                                            </div>
                                        )}
                                        {dentalChart.patient.email && (
                                            <div className="flex items-center gap-2 text-gray-500 text-sm">
                                                <Mail className="w-4 h-4" />
                                                <span>{dentalChart.patient.email}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="flex items-start gap-2">
                                <button
                                    onClick={() => handlePrint()}
                                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white rounded-lg hover:opacity-90 transition-opacity font-medium"
                                >
                                    <Printer className="w-4 h-4" />
                                    Print Chart
                                </button>
                            </div>
                        </div>

                        {dentalChart?.lastUpdatedBy && (
                            <p className="text-sm text-gray-400 mt-4">
                                Last updated by {dentalChart.lastUpdatedBy.name} on{' '}
                                {new Date(dentalChart.updatedAt).toLocaleDateString()}
                            </p>
                        )}
                    </div>
                </div>

                {/* Summary Cards */}
                {dentalChart && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-white p-4 rounded-xl border border-orange-200 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                                    <span className="text-orange-600 font-bold">
                                        {dentalChart.teeth.reduce((acc, t) =>
                                            acc + t.conditions.filter(c => c.status === 'existing').length, 0
                                        )}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Active Conditions</p>
                                    <p className="text-xs text-gray-500">Require attention</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-blue-200 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                    <span className="text-blue-600 font-bold">
                                        {dentalChart.teeth.reduce((acc, t) =>
                                            acc + t.conditions.filter(c => c.status === 'treated').length, 0
                                        )}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Treated</p>
                                    <p className="text-xs text-gray-500">Completed treatments</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-green-200 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                                    <span className="text-green-600 font-bold">
                                        {dentalChart.teeth.reduce((acc, t) =>
                                            acc + t.conditions.filter(c => c.status === 'planned').length, 0
                                        )}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Planned</p>
                                    <p className="text-xs text-gray-500">Upcoming treatments</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                                    <span className="text-gray-600 font-bold">
                                        {dentalChart.teeth.filter(t => t.status === 'missing').length}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Missing</p>
                                    <p className="text-xs text-gray-500">Missing teeth</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Dental Chart Instructions */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <p className="text-sm text-blue-700">
                        <strong>Tip:</strong> Click on any tooth to view details, add conditions, or
                        update its status. {viewMode === '3d' && 'Drag to rotate, scroll to zoom.'}
                    </p>

                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-blue-200 shadow-sm">
                        <button
                            onClick={() => setViewMode('2d')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === '2d'
                                    ? 'bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            <Grid2X2 className="w-4 h-4" />
                            2D View
                        </button>
                        <button
                            onClick={() => setViewMode('3d')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === '3d'
                                    ? 'bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] text-white shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            <Box className="w-4 h-4" />
                            3D View
                            {!is3DPreloaded && viewMode !== '3d' && (
                                <span className="text-xs opacity-60">(loading...)</span>
                            )}
                        </button>
                    </div>
                </div>

                {/* Dental Chart Viewer - 2D or 3D based on viewMode */}
                {dentalChart && viewMode === '2d' && (
                    <DentalChartViewer
                        teeth={dentalChart.teeth}
                        onToothClick={handleToothClick}
                        selectedTooth={selectedToothNumber}
                        defaultNumberingSystem={numberingSystem}
                    />
                )}

                {dentalChart && viewMode === '3d' && (
                    <div className="relative">
                        <DentalChart3D
                            teeth={dentalChart.teeth}
                            onToothClick={handleToothClick}
                            selectedTooth={selectedToothNumber}
                            numberingSystem={numberingSystem}
                        />
                    </div>
                )}

                {/* Condition Details */}
                {dentalChart && dentalChart.teeth.filter(t => t.conditions.length > 0).length > 0 && (
                    <div className="mt-6 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Condition Details</h2>
                        <div className="space-y-4">
                            {dentalChart.teeth
                                .filter(t => t.conditions.length > 0)
                                .map(tooth => {
                                    const toothPosition = parseInt(tooth.toothNumber.charAt(1));
                                    const toothNames: Record<number, string> = {
                                        1: 'Central Incisor', 2: 'Lateral Incisor', 3: 'Canine',
                                        4: 'First Premolar', 5: 'Second Premolar', 6: 'First Molar',
                                        7: 'Second Molar', 8: 'Third Molar'
                                    };
                                    const quadrantNames: Record<number, string> = {
                                        1: 'Upper Right', 2: 'Upper Left', 3: 'Lower Left', 4: 'Lower Right'
                                    };
                                    const quadrant = parseInt(tooth.toothNumber.charAt(0));
                                    const toothName = `${quadrantNames[quadrant]} ${toothNames[toothPosition]}`;

                                    return (
                                        <div
                                            key={tooth.toothNumber}
                                            className="p-4 bg-gray-50 rounded-lg border-l-4 border-gray-300 hover:border-blue-400 transition-colors cursor-pointer"
                                            onClick={() => handleToothClick(tooth.toothNumber)}
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <div>
                                                    <span className="font-medium text-gray-900">
                                                        Tooth #{tooth.toothNumber}
                                                    </span>
                                                    <span className="text-gray-500 text-sm ml-2">{toothName}</span>
                                                </div>
                                                <span className={`px-2 py-1 rounded text-xs font-medium ${tooth.status === 'present'
                                                    ? 'bg-green-100 text-green-700'
                                                    : tooth.status === 'missing'
                                                        ? 'bg-gray-100 text-gray-700'
                                                        : 'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    {tooth.status.charAt(0).toUpperCase() + tooth.status.slice(1)}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {tooth.conditions.map((condition, idx) => {
                                                    const conditionLabels: Record<string, string> = {
                                                        cavity: 'Cavity', filling: 'Filling', crown: 'Crown',
                                                        bridge: 'Bridge', implant: 'Implant', root_canal: 'Root Canal',
                                                        extraction: 'Extraction', veneer: 'Veneer', sealant: 'Sealant',
                                                        fracture: 'Fracture', abscess: 'Abscess', periodontitis: 'Periodontitis',
                                                        gingivitis: 'Gingivitis', decay: 'Decay', wear: 'Wear',
                                                        sensitivity: 'Sensitivity', other: 'Other'
                                                    };
                                                    return (
                                                        <span
                                                            key={idx}
                                                            className={`px-2 py-1 rounded text-xs font-medium ${condition.status === 'existing'
                                                                ? 'bg-orange-100 text-orange-700'
                                                                : condition.status === 'treated'
                                                                    ? 'bg-blue-100 text-blue-700'
                                                                    : 'bg-green-100 text-green-700'
                                                                }`}
                                                        >
                                                            {conditionLabels[condition.type] || condition.type}
                                                            {condition.severity !== 'mild' && ` (${condition.severity})`}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                )}

                {/* Hidden Printable Component */}
                {dentalChart && (
                    <div style={{ display: 'none' }}>
                        <PrintableDentalChart
                            ref={printRef}
                            teeth={dentalChart.teeth}
                            patient={dentalChart.patient}
                            numberingSystem={numberingSystem}
                            lastUpdated={dentalChart.updatedAt}
                            updatedBy={dentalChart.lastUpdatedBy?.name}
                        />
                    </div>
                )}

                {/* Tooth Detail Modal */}
                {selectedTooth && (
                    <ToothDetailModal
                        isOpen={isModalOpen}
                        onClose={handleCloseModal}
                        tooth={selectedTooth}
                        patientId={patientId}
                        onConditionAdded={handleConditionAdded}
                        onConditionDeleted={handleConditionDeleted}
                        onToothUpdated={handleToothUpdated}
                    />
                )}
            </div>
        </div>
    );
}
