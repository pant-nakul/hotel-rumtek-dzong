'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
    IToothRecord,
    ToothStatus,
    ToothConditionType,
    ConditionStatus,
    Severity,
    ToothSurface,
    getToothName,
    getConditionLabel,
} from '@/lib/dental-chart-types';
import { SurfaceSelector, ToothDetail } from './DentalChartViewer';

interface ToothDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    tooth: IToothRecord;
    patientId: string;
    onConditionAdded: () => void;
    onConditionDeleted: () => void;
    onToothUpdated: () => void;
    readOnly?: boolean;
}

export default function ToothDetailModal({
    isOpen,
    onClose,
    tooth,
    patientId,
    onConditionAdded,
    onConditionDeleted,
    onToothUpdated,
    readOnly = false,
}: ToothDetailModalProps) {
    const [isAddingCondition, setIsAddingCondition] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form state for new condition
    const [conditionType, setConditionType] = useState<ToothConditionType>(ToothConditionType.CAVITY);
    const [surfaces, setSurfaces] = useState<ToothSurface[]>([]);
    const [severity, setSeverity] = useState<Severity>(Severity.MILD);
    const [status, setStatus] = useState<ConditionStatus>(ConditionStatus.EXISTING);
    const [notes, setNotes] = useState('');

    // Form state for updating tooth status
    const [toothStatus, setToothStatus] = useState<ToothStatus>(tooth.status);
    const [toothNotes, setToothNotes] = useState(tooth.notes || '');

    if (!isOpen) return null;

    const resetConditionForm = () => {
        setConditionType(ToothConditionType.CAVITY);
        setSurfaces([]);
        setSeverity(Severity.MILD);
        setStatus(ConditionStatus.EXISTING);
        setNotes('');
        setIsAddingCondition(false);
    };

    const handleSurfaceToggle = (surface: ToothSurface) => {
        setSurfaces((prev) =>
            prev.includes(surface) ? prev.filter((s) => s !== surface) : [...prev, surface]
        );
    };

    const handleAddCondition = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(
                `/api/patients/${patientId}/dental-chart/tooth/${tooth.toothNumber}/condition`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: conditionType,
                        surfaces,
                        severity,
                        status,
                        notes: notes.trim() || undefined,
                    }),
                }
            );

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to add condition');
            }

            resetConditionForm();
            onConditionAdded();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCondition = async (conditionId: string) => {
        if (!confirm('Are you sure you want to delete this condition?')) return;

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/dental-chart/condition/${conditionId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to delete condition');
            }

            onConditionDeleted();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateToothStatus = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/patients/${patientId}/dental-chart`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toothNumber: tooth.toothNumber,
                    status: toothStatus,
                    notes: toothNotes.trim() || undefined,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to update tooth');
            }

            setIsUpdatingStatus(false);
            onToothUpdated();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 transition-opacity"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Modal Container */}
            <div className="flex min-h-full items-center justify-center p-4">
                {/* Modal */}
                <div className="relative bg-white rounded-xl text-left overflow-hidden shadow-xl w-full max-w-lg">
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                Tooth #{tooth.toothNumber}
                            </h2>
                            <p className="text-sm text-gray-500">{getToothName(tooth.toothNumber)}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="px-6 py-4 max-h-[60vh] overflow-y-auto">
                        {error && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                                {error}
                            </div>
                        )}

                        {/* Tooth Status Section */}
                        {!readOnly && !isAddingCondition && (
                            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-sm font-medium text-gray-700">
                                        Tooth Status
                                    </label>
                                    <span
                                        className={`px-3 py-1 rounded-full text-sm font-medium ${tooth.status === ToothStatus.PRESENT
                                                ? 'bg-green-100 text-green-700'
                                                : tooth.status === ToothStatus.MISSING
                                                    ? 'bg-gray-200 text-gray-700'
                                                    : 'bg-yellow-100 text-yellow-700'
                                            }`}
                                    >
                                        Current: {tooth.status.charAt(0).toUpperCase() + tooth.status.slice(1)}
                                    </span>
                                </div>

                                {isUpdatingStatus ? (
                                    <div className="space-y-3">
                                        <div className="grid grid-cols-2 gap-2">
                                            {Object.values(ToothStatus).map((s) => (
                                                <button
                                                    key={s}
                                                    type="button"
                                                    onClick={() => setToothStatus(s)}
                                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${toothStatus === s
                                                            ? s === ToothStatus.MISSING
                                                                ? 'bg-gray-700 text-white'
                                                                : s === ToothStatus.PRESENT
                                                                    ? 'bg-green-600 text-white'
                                                                    : 'bg-yellow-500 text-white'
                                                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {s === ToothStatus.MISSING && '✕ '}
                                                    {s === ToothStatus.PRESENT && '✓ '}
                                                    {s.charAt(0).toUpperCase() + s.slice(1)}
                                                </button>
                                            ))}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Notes (optional)
                                            </label>
                                            <textarea
                                                value={toothNotes}
                                                onChange={(e) => setToothNotes(e.target.value)}
                                                rows={2}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Add notes about this tooth..."
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={handleUpdateToothStatus}
                                                disabled={loading || toothStatus === tooth.status}
                                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                            >
                                                {loading ? 'Saving...' : 'Save Changes'}
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setIsUpdatingStatus(false);
                                                    setToothStatus(tooth.status);
                                                    setToothNotes(tooth.notes || '');
                                                }}
                                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setIsUpdatingStatus(true)}
                                        className="w-full px-4 py-2 text-sm text-blue-600 hover:text-blue-700 font-medium border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                                    >
                                        Change Status (Mark Missing, etc.)
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Add Condition Form */}
                        {isAddingCondition && !readOnly ? (
                            <div className="space-y-4">
                                <h3 className="font-medium text-gray-900">Add New Condition</h3>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Condition Type
                                    </label>
                                    <select
                                        value={conditionType}
                                        onChange={(e) => setConditionType(e.target.value as ToothConditionType)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        {Object.values(ToothConditionType).map((type) => (
                                            <option key={type} value={type}>
                                                {getConditionLabel(type)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <SurfaceSelector
                                    selectedSurfaces={surfaces}
                                    onSurfaceToggle={handleSurfaceToggle}
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Severity
                                        </label>
                                        <select
                                            value={severity}
                                            onChange={(e) => setSeverity(e.target.value as Severity)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            {Object.values(Severity).map((s) => (
                                                <option key={s} value={s}>
                                                    {s.charAt(0).toUpperCase() + s.slice(1)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Status
                                        </label>
                                        <select
                                            value={status}
                                            onChange={(e) => setStatus(e.target.value as ConditionStatus)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            {Object.values(ConditionStatus).map((s) => (
                                                <option key={s} value={s}>
                                                    {s.charAt(0).toUpperCase() + s.slice(1)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Notes (optional)
                                    </label>
                                    <textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        rows={2}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Additional notes..."
                                    />
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <button
                                        onClick={handleAddCondition}
                                        disabled={loading}
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {loading ? 'Adding...' : 'Add Condition'}
                                    </button>
                                    <button
                                        onClick={resetConditionForm}
                                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <ToothDetail
                                tooth={tooth}
                                onAddCondition={!readOnly ? () => setIsAddingCondition(true) : undefined}
                                onDeleteCondition={!readOnly ? handleDeleteCondition : undefined}
                                readOnly={readOnly}
                            />
                        )}
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                        <button
                            onClick={onClose}
                            className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
