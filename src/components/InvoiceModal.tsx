import React, { useRef, useState, useEffect } from 'react';
import { X, Printer, Download, Loader2 } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { Invoice } from './Invoice';

interface InvoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    appointmentId: string;
}

export function InvoiceModal({ isOpen, onClose, appointmentId }: InvoiceModalProps) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [invoiceData, setInvoiceData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const componentRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: invoiceData ? `Invoice-${invoiceData.invoice.id}` : 'Invoice',
    });

    useEffect(() => {
        if (isOpen && appointmentId) {
            fetchInvoice();
        } else {
            setInvoiceData(null);
            setLoading(true);
            setError('');
        }
    }, [isOpen, appointmentId]);

    const fetchInvoice = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/invoices/${appointmentId}`);
            const data = await res.json();

            if (data.success) {
                setInvoiceData(data.data);
            } else {
                setError(data.error || 'Failed to fetch invoice');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Invoice Details</h2>
                    <div className="flex items-center gap-2">
                        {invoiceData && !loading && !error && (
                            <button
                                onClick={() => handlePrint()}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium text-sm"
                            >
                                <Printer className="w-4 h-4" />
                                Print / Save PDF
                            </button>
                        )}
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
                            <p className="text-gray-500">Generating invoice...</p>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center h-64 text-center">
                            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-3">
                                <X className="w-6 h-6" />
                            </div>
                            <p className="text-gray-900 font-medium">{error}</p>
                            <button
                                onClick={fetchInvoice}
                                className="mt-4 text-blue-600 hover:underline text-sm"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : (
                        <div className="shadow-lg rounded-xl overflow-hidden">
                            <Invoice ref={componentRef} data={invoiceData} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
