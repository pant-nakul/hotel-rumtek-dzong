import { Metadata } from "next";
import { Phone, MessageCircle, MapPin, Clock } from "lucide-react";
import AppointmentForm from "@/components/AppointmentForm";
import { getClinicData } from "@/lib/clinicApi";

export const metadata: Metadata = {
    title: "Book an Appointment",
    description:
        "Schedule your dental appointment at SmileSure Dental Care in Sector 120, Noida. Call, WhatsApp, or book online. Quick and easy appointment booking.",
};

export default async function AppointmentPage() {
    // Fetch clinic data server-side
    const clinicData = await getClinicData();

    // Get visible values
    const phone = clinicData?.clinic?.phone?.visible ? clinicData.clinic.phone.value : null;
    const whatsapp = clinicData?.clinic?.whatsapp?.visible ? clinicData.clinic.whatsapp.value : null;
    const mapUrl = clinicData?.clinic?.mapUrl?.visible ? clinicData.clinic.mapUrl.value : null;
    const fullAddress = clinicData?.clinic?.fullAddress?.visible ? clinicData.clinic.fullAddress.value : null;
    const parking = clinicData?.clinic?.parking?.visible ? clinicData.clinic.parking.value : null;
    const timings = clinicData?.clinic?.timings?.visible ? clinicData.clinic.timings.value : null;
    const address = clinicData?.clinic?.address?.visible ? clinicData.clinic.address.value : null;

    return (
        <>
            {/* Hero */}
            <section className="py-20 bg-gradient-to-b from-sky-50/50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <span className="inline-block px-4 py-1 bg-[#4A90D9]/10 text-[#4A90D9] rounded-full text-sm font-medium mb-4">
                        Book Now
                    </span>
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
                        Schedule Your <span className="text-[#4A90D9]">Appointment</span>
                    </h1>
                    <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                        Scheduling your dental visit is quick and easy. Choose the option most convenient for you.
                    </p>
                </div>
            </section>

            {/* Booking Options */}
            <section className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                        {/* Call */}
                        {phone && (
                            <a
                                href={`tel:${phone}`}
                                className="group bg-white rounded-2xl p-8 border-2 border-gray-100 hover:border-[#4A90D9] shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center"
                            >
                                <div className="w-16 h-16 bg-[#4A90D9]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-[#4A90D9] transition-colors duration-300">
                                    <Phone className="w-8 h-8 text-[#4A90D9] group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">Call Us</h3>
                                <p className="text-[#4A90D9] font-semibold">{phone}</p>
                                <p className="text-sm text-gray-500 mt-2">Tap to call directly</p>
                            </a>
                        )}

                        {/* WhatsApp */}
                        {whatsapp && (
                            <a
                                href={`https://wa.me/${whatsapp}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group bg-white rounded-2xl p-8 border-2 border-gray-100 hover:border-[#25D366] shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center"
                            >
                                <div className="w-16 h-16 bg-[#25D366]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-[#25D366] transition-colors duration-300">
                                    <MessageCircle className="w-8 h-8 text-[#25D366] group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">WhatsApp</h3>
                                <p className="text-[#25D366] font-semibold">Message Us</p>
                                <p className="text-sm text-gray-500 mt-2">Quick response on WhatsApp</p>
                            </a>
                        )}

                        {/* Location */}
                        {mapUrl && (
                            <a
                                href={mapUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group bg-white rounded-2xl p-8 border-2 border-gray-100 hover:border-[#4A90D9] shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center"
                            >
                                <div className="w-16 h-16 bg-[#4A90D9]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-[#4A90D9] transition-colors duration-300">
                                    <MapPin className="w-8 h-8 text-[#4A90D9] group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">Visit Us</h3>
                                <p className="text-gray-600 text-sm">{address?.city || 'Noida'}</p>
                                <p className="text-sm text-gray-500 mt-2">Get directions</p>
                            </a>
                        )}
                    </div>

                    {/* Appointment Form */}
                    <div className="max-w-3xl mx-auto">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-gray-900">
                                Or Fill the Form Below
                            </h2>
                            <p className="text-gray-600 mt-2">
                                Our team will confirm your appointment within 24 hours.
                            </p>
                        </div>
                        <AppointmentForm />
                    </div>
                </div>
            </section>

            {/* Clinic Info */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        {timings && (
                            <div className="bg-white rounded-2xl p-8 shadow-sm">
                                <Clock className="w-10 h-10 text-[#4A90D9] mb-4" />
                                <h3 className="text-xl font-semibold text-gray-900 mb-4">Clinic Timings</h3>
                                <ul className="space-y-2 text-gray-600">
                                    <li className="flex justify-between">
                                        <span>Monday - Friday</span>
                                        <span className="font-medium">{timings.weekdays}</span>
                                    </li>
                                    <li className="flex justify-between">
                                        <span>Saturday</span>
                                        <span className="font-medium">{timings.saturday}</span>
                                    </li>
                                    <li className="flex justify-between">
                                        <span>Sunday</span>
                                        <span className="font-medium">{timings.sunday}</span>
                                    </li>
                                </ul>
                            </div>
                        )}

                        {(fullAddress || parking) && (
                            <div className="bg-white rounded-2xl p-8 shadow-sm">
                                <MapPin className="w-10 h-10 text-[#4A90D9] mb-4" />
                                <h3 className="text-xl font-semibold text-gray-900 mb-4">Location</h3>
                                {fullAddress && <p className="text-gray-600 mb-4">{fullAddress}</p>}
                                {parking && <p className="text-sm text-gray-500">{parking}</p>}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}
