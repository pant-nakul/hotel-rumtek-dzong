import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Appointment from '@/models/Appointment';
import Payment from '@/models/Payment';
import User, { UserRole } from '@/models/User';
import Settings from '@/models/Settings';
import Clinic from '@/models/Clinic';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import logger from '@/lib/logger';
import { extractRawClinicSection } from '@/lib/clinicApi';

async function handleGet(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    { user }: AuthenticatedRequest
) {
    const startTime = Date.now();
    const { appointmentId } = await context.params;
    const path = `/api/invoices/${appointmentId}`;

    try {
        logger.api.request('GET', path, { userId: user.userId });

        if (!appointmentId) {
            return NextResponse.json(
                { error: 'Appointment ID is required' },
                { status: 400 }
            );
        }

        await connectDB();

        // 1. Fetch Appointment
        const appointment = await Appointment.findById(appointmentId).lean();
        if (!appointment) {
            return NextResponse.json(
                { error: 'Appointment not found' },
                { status: 404 }
            );
        }

        // 2. Fetch Payment
        const payment = await Payment.findOne({ appointmentId }).lean();
        if (!payment) {
            return NextResponse.json(
                { error: 'Payment record not found for this appointment' },
                { status: 404 }
            );
        }

        // 3. Authorization Check
        // If user is USER (Patient), they must own the appointment
        if (user.role === UserRole.USER && appointment.patientId.toString() !== user.userId) {
            return NextResponse.json(
                { error: 'Unauthorized access to invoice' },
                { status: 403 }
            );
        }

        // 4. Fetch Patient Details
        const patient = await User.findById(appointment.patientId)
            .select('name email mobileNumber address')
            .lean();

        if (!patient) {
            return NextResponse.json(
                { error: 'Patient details not found' },
                { status: 404 }
            );
        }

        // 5. Fetch Settings for GST
        const settings = await Settings.findOne().lean();
        const gstin = settings?.gstin || '';
        const gstRate = settings?.gstRate || 0;

        // 6. Fetch Clinic data from database (ignoring visibility for invoices)
        const clinicDoc = await Clinic.findOne().select('-auditLog').lean();

        // Extract raw clinic values (no visibility filtering for invoices)
        const clinicData = clinicDoc?.clinic ? {
            name: clinicDoc.clinic.name?.value || 'SmileSure',
            address: clinicDoc.clinic.address?.value || {
                line1: '',
                line2: '',
                city: '',
                state: '',
                pincode: ''
            },
            phone: clinicDoc.clinic.phone?.value || '',
            email: clinicDoc.clinic.email?.value || '',
        } : {
            name: 'SmileSure',
            address: { line1: '', line2: '', city: '', state: '', pincode: '' },
            phone: '',
            email: '',
        };

        let taxDetails: Record<string, string | number> | undefined = undefined;
        let subtotal = payment.amount;

        if (gstRate > 0 && gstin) {
            // Formula: Total = Base + (Base * Rate / 100) => Base = Total / (1 + Rate/100)
            const baseAmount = payment.amount / (1 + gstRate / 100);
            const totalTax = payment.amount - baseAmount;

            subtotal = Number(baseAmount.toFixed(2));
            const halfTax = totalTax / 2;
            const cgstAmount = Number(halfTax.toFixed(2));
            const sgstAmount = Number(halfTax.toFixed(2));

            taxDetails = {
                gstin,
                gstRate,
                cgst: cgstAmount,
                sgst: sgstAmount,
                taxableAmount: subtotal
            };
        }

        // 7. Construct Invoice Data
        const invoiceData = {
            clinic: {
                name: clinicData.name,
                address: clinicData.address,
                phone: clinicData.phone,
                email: clinicData.email,
                logo: '/logo.png',
                gstin: gstin
            },
            invoice: {
                id: `INV-${payment._id.toString().slice(-6).toUpperCase()}`,
                date: payment.paymentDate,
                appointmentId: appointment._id,
            },
            patient: {
                name: patient.name,
                email: patient.email || '',
                mobile: patient.mobileNumber,
                address: patient.address || 'N/A',
            },
            items: [
                {
                    description: `Dental Treatment - ${appointment.treatmentType}`,
                    amount: subtotal,
                },
            ],
            tax: taxDetails,
            payment: {
                totalAmount: payment.amount,
                mode: payment.paymentMode,
                transactionNumber: payment.transactionNumber,
                date: payment.paymentDate,
            }
        };

        logger.api.response('GET', path, 200, Date.now() - startTime);

        return NextResponse.json({
            success: true,
            data: invoiceData,
        });

    } catch (error) {
        logger.api.error('GET', path, error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export const GET = withAuth(handleGet);
