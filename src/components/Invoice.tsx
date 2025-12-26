import React from 'react';

interface TaxDetails {
    gstin: string;
    gstRate: number;
    cgst: number;
    sgst: number;
    taxableAmount: number;
}

interface InvoiceData {
    clinic: {
        name: string;
        address: {
            line1: string;
            line2: string;
            city: string;
            state: string;
            pincode: string;
        };
        phone: string;
        email: string;
        logo: string;
        gstin?: string;
    };
    invoice: {
        id: string;
        date: string;
        appointmentId: string;
    };
    patient: {
        name: string;
        email: string;
        mobile: string;
        address: string;
    };
    items: {
        description: string;
        amount: number;
    }[];
    tax?: TaxDetails;
    payment: {
        totalAmount: number;
        mode: string;
        transactionNumber?: string;
        date: string;
    };
}

interface InvoiceProps {
    data: InvoiceData;
}

export const Invoice = React.forwardRef<HTMLDivElement, InvoiceProps>(({ data }, ref) => {
    const { clinic, invoice, patient, payment, items, tax } = data;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    return (
        <>
            <style jsx global>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 20mm 15mm;
                    }
                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>
            <div ref={ref} className="bg-white p-8 max-w-[800px] mx-auto text-sm">
                {/* Header */}
                <div className="flex justify-between items-start border-b border-gray-200 pb-6 mb-6">
                    <div className="w-1/2">
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">{clinic.name}</h1>
                        <div className="text-gray-600 space-y-1 text-sm">
                            <p>{clinic.address.line1}</p>
                            <p>{clinic.address.line2}</p>
                            <p>{clinic.address.city}, {clinic.address.state} - {clinic.address.pincode}</p>
                            <p>Phone: {clinic.phone}</p>
                            <p>Email: {clinic.email}</p>
                            {clinic.gstin && <p className="font-semibold mt-2">GSTIN: {clinic.gstin}</p>}
                        </div>
                    </div>
                    <div className="text-right">
                        <h2 className="text-3xl font-bold text-gray-200 uppercase tracking-widest mb-4">Invoice</h2>
                        <div className="space-y-1 text-sm">
                            <p><span className="text-gray-500">Invoice No:</span> <span className="font-semibold">{invoice.id}</span></p>
                            <p><span className="text-gray-500">Date:</span> <span className="font-semibold">{formatDate(invoice.date)}</span></p>
                        </div>
                    </div>
                </div>

                {/* Bill To */}
                <div className="mb-6">
                    <h3 className="text-gray-500 font-semibold mb-2 uppercase text-xs tracking-wider">Bill To</h3>
                    <div className="text-gray-900 font-medium text-base">{patient.name}</div>
                    <div className="text-gray-600 mt-1 text-sm">
                        <p>{patient.address}</p>
                        <p>{patient.mobile}</p>
                        {patient.email && <p>{patient.email}</p>}
                    </div>
                </div>

                {/* Items Table */}
                <div className="mb-6">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-y border-gray-200 text-left">
                                <th className="py-3 px-4 font-semibold text-gray-700">Description</th>
                                <th className="py-3 px-4 font-semibold text-gray-700 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {items.map((item, index) => (
                                <tr key={index}>
                                    <td className="py-3 px-4 text-gray-900">{item.description}</td>
                                    <td className="py-3 px-4 text-gray-900 text-right">{formatCurrency(item.amount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Totals */}
                <div className="flex justify-end mb-8">
                    <div className="w-1/2 space-y-2">
                        {tax ? (
                            <>
                                <div className="flex justify-between text-gray-600 text-sm">
                                    <span>Taxable Amount</span>
                                    <span>{formatCurrency(tax.taxableAmount)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 text-sm">
                                    <span>CGST ({tax.gstRate / 2}%)</span>
                                    <span>{formatCurrency(tax.cgst)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 text-sm">
                                    <span>SGST ({tax.gstRate / 2}%)</span>
                                    <span>{formatCurrency(tax.sgst)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-gray-900 text-base pt-3 border-t border-gray-200">
                                    <span>Total Amount</span>
                                    <span>{formatCurrency(payment.totalAmount)}</span>
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 pt-1">
                                    <span>(Inclusive of GST @ {tax.gstRate}%)</span>
                                </div>
                            </>
                        ) : (
                            <div className="flex justify-between font-bold text-gray-900 text-base pt-3 border-t border-gray-200">
                                <span>Total Amount</span>
                                <span>{formatCurrency(payment.totalAmount)}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Payment Details */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3 text-sm">Payment Information</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                            <span className="text-gray-500 block mb-1">Mode of Payment</span>
                            <span className="font-medium">{payment.mode}</span>
                        </div>
                        {payment.transactionNumber && (
                            <div>
                                <span className="text-gray-500 block mb-1">Transaction Ref</span>
                                <span className="font-medium">{payment.transactionNumber}</span>
                            </div>
                        )}
                        <div>
                            <span className="text-gray-500 block mb-1">Payment Date</span>
                            <span className="font-medium">{formatDate(payment.date)}</span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center text-gray-500 text-xs border-t border-gray-100 pt-6">
                    <p>Thank you for choosing {clinic.name}.</p>
                    <p className="mt-1">For any queries, please contact us at {clinic.phone} or {clinic.email}</p>
                </div>
            </div>
        </>
    );
});

Invoice.displayName = 'Invoice';
