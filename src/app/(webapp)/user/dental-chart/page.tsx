'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Loader2,
    AlertCircle,
    Smile,
    Info,
} from 'lucide-react';
import DentalChartViewer from '@/components/webapp/DentalChartViewer';
import { IToothRecord, getToothName, getConditionLabel, getSurfaceLabel } from '@/lib/dental-chart-types';

interface DentalChartData {
    _id: string;
    patientId: string;
    teeth: IToothRecord[];
    updatedAt: string;
}

export default function UserDentalChartPage() {
    const router = useRouter();
    const [dentalChart, setDentalChart] = useState<DentalChartData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedToothNumber, setSelectedToothNumber] = useState<string | null>(null);

    const fetchDentalChart = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch current user's profile to get their ID
            const profileResponse = await fetch('/api/auth/me');
            if (!profileResponse.ok) {
                throw new Error('Failed to fetch profile');
            }
            const profileData = await profileResponse.json();

            if (!profileData.authenticated || !profileData.user) {
                throw new Error('Not authenticated');
            }

            const patientId = profileData.user.id; // API returns 'id' not '_id'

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
    }, []);

    useEffect(() => {
        fetchDentalChart();
    }, [fetchDentalChart]);

    const handleToothClick = (toothNumber: string) => {
        setSelectedToothNumber(toothNumber === selectedToothNumber ? null : toothNumber);
    };

    const selectedTooth = dentalChart?.teeth.find(
        (t) => t.toothNumber === selectedToothNumber
    );

    // Count conditions for summary
    const conditionSummary = dentalChart?.teeth.reduce(
        (acc, tooth) => {
            tooth.conditions.forEach((condition) => {
                if (condition.status === 'existing') acc.existing++;
                if (condition.status === 'treated') acc.treated++;
                if (condition.status === 'planned') acc.planned++;
            });
            if (tooth.status === 'missing') acc.missing++;
            return acc;
        },
        { existing: 0, treated: 0, planned: 0, missing: 0 }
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
                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-[#4A90D9] to-[#7EC8E3] flex items-center justify-center">
                                <Smile className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">My Dental Chart</h1>
                                <p className="text-gray-500">View your dental health record</p>
                            </div>
                        </div>

                        {/* Summary Cards */}
                        {conditionSummary && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                                    <p className="text-2xl font-bold text-orange-600">
                                        {conditionSummary.existing}
                                    </p>
                                    <p className="text-sm text-orange-700">Active Conditions</p>
                                </div>
                                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                                    <p className="text-2xl font-bold text-blue-600">
                                        {conditionSummary.treated}
                                    </p>
                                    <p className="text-sm text-blue-700">Treated</p>
                                </div>
                                <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                                    <p className="text-2xl font-bold text-green-600">
                                        {conditionSummary.planned}
                                    </p>
                                    <p className="text-sm text-green-700">Planned Treatments</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <p className="text-2xl font-bold text-gray-600">
                                        {conditionSummary.missing}
                                    </p>
                                    <p className="text-sm text-gray-700">Missing Teeth</p>
                                </div>
                            </div>
                        )}

                        {dentalChart && (
                            <p className="text-sm text-gray-400 mt-4">
                                Last updated: {new Date(dentalChart.updatedAt).toLocaleDateString()}
                            </p>
                        )}
                    </div>
                </div>

                {/* Info Banner */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div>
                        <p className="text-sm text-blue-700">
                            <strong>About Your Dental Chart:</strong> This chart shows the current status
                            of your teeth and any conditions recorded by your dentist. Click on any tooth
                            to see more details. For any questions, please consult with your dentist during
                            your next appointment.
                        </p>
                    </div>
                </div>

                {/* Dental Chart Viewer (Read-only) */}
                {dentalChart && (
                    <DentalChartViewer
                        teeth={dentalChart.teeth}
                        onToothClick={handleToothClick}
                        selectedTooth={selectedToothNumber}
                        readOnly={true}
                    />
                )}

                {/* Selected Tooth Details */}
                {selectedTooth && (
                    <div className="mt-6 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900 mb-2">
                            Tooth #{selectedTooth.toothNumber}
                        </h2>
                        <p className="text-gray-500 mb-4">{getToothName(selectedTooth.toothNumber)}</p>

                        <div className="flex items-center gap-2 mb-4">
                            <span className="text-sm text-gray-600">Status:</span>
                            <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${selectedTooth.status === 'present'
                                    ? 'bg-green-100 text-green-700'
                                    : selectedTooth.status === 'missing'
                                        ? 'bg-gray-100 text-gray-700'
                                        : 'bg-yellow-100 text-yellow-700'
                                    }`}
                            >
                                {selectedTooth.status.charAt(0).toUpperCase() + selectedTooth.status.slice(1)}
                            </span>
                        </div>

                        {selectedTooth.notes && (
                            <div className="p-3 bg-gray-50 rounded-lg mb-4">
                                <p className="text-sm text-gray-600">{selectedTooth.notes}</p>
                            </div>
                        )}

                        <h3 className="font-medium text-gray-900 mb-3">Conditions</h3>
                        {selectedTooth.conditions.length === 0 ? (
                            <p className="text-sm text-gray-500 italic">
                                No conditions recorded for this tooth.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {selectedTooth.conditions.map((condition, idx) => (
                                    <div
                                        key={condition._id?.toString() || idx}
                                        className={`p-4 bg-gray-50 rounded-lg border-l-4 ${condition.status === 'existing'
                                            ? 'border-l-orange-500'
                                            : condition.status === 'treated'
                                                ? 'border-l-blue-500'
                                                : 'border-l-green-500'
                                            }`}
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="font-medium text-gray-900">
                                                {getConditionLabel(condition.type)}
                                            </span>
                                            <span
                                                className={`px-2 py-0.5 rounded text-xs font-medium ${condition.status === 'existing'
                                                    ? 'bg-orange-100 text-orange-700'
                                                    : condition.status === 'treated'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-green-100 text-green-700'
                                                    }`}
                                            >
                                                {condition.status === 'existing'
                                                    ? 'Active'
                                                    : condition.status === 'treated'
                                                        ? 'Treated'
                                                        : 'Planned'}
                                            </span>
                                        </div>
                                        {condition.surfaces.length > 0 && (
                                            <p className="text-sm text-gray-500">
                                                Affected areas: {condition.surfaces.map((s) => getSurfaceLabel(s)).join(', ')}
                                            </p>
                                        )}
                                        {condition.notes && (
                                            <p className="text-sm text-gray-600 mt-1">{condition.notes}</p>
                                        )}
                                        <p className="text-xs text-gray-400 mt-2">
                                            Recorded: {new Date(condition.addedAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
