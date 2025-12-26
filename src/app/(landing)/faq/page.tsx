import { Metadata } from "next";
import FAQAccordion from "@/components/FAQAccordion";
import faqsData from "@/data/faqs.json";
import Link from "next/link";
import { Phone, MessageCircle, HelpCircle, Calendar } from "lucide-react";
import { getHotelData } from "@/lib/hotelApi";

export const metadata: Metadata = {
    title: "Frequently Asked Questions | Hotel Rumtek Dzong",
    description:
        "Common questions about staying at Hotel Rumtek Dzong. Learn about check-in times, airport transfers, nearby attractions, dining, and hotel policies.",
};

export default async function FAQPage() {
    const hotelData = await getHotelData();

    const hotelName = hotelData?.hotel?.name?.visible ? hotelData.hotel.name.value : 'Hotel Rumtek Dzong';
    const phone = hotelData?.hotel?.phone?.visible ? hotelData.hotel.phone.value : null;
    const whatsapp = hotelData?.hotel?.whatsapp?.visible ? hotelData.hotel.whatsapp.value : null;

    return (
        <>
            {/* Hero */}
            <section className="py-20 bg-gradient-to-b from-amber-50/50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                        <HelpCircle className="w-4 h-4 inline mr-2" />
                        FAQs
                    </span>
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
                        Frequently Asked <span className="text-amber-600">Questions</span>
                    </h1>
                    <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                        Find answers to common questions about your stay at {hotelName}. Can&apos;t find what you&apos;re looking for? Feel free to contact us!
                    </p>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-16 bg-white">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <FAQAccordion faqs={faqsData.faqs} />
                </div>
            </section>

            {/* Still Have Questions */}
            <section className="py-16 bg-gradient-to-b from-white to-amber-50/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 text-center max-w-2xl mx-auto">
                        <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <MessageCircle className="w-8 h-8 text-amber-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                            Still Have Questions?
                        </h2>
                        <p className="text-gray-600 mb-8">
                            We&apos;re here to help! Feel free to reach out to us for any queries about your booking or stay.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            {phone && (
                                <a
                                    href={`tel:${phone}`}
                                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-700 transition-colors"
                                >
                                    <Phone className="w-5 h-5" />
                                    Call Us
                                </a>
                            )}
                            {whatsapp && (
                                <a
                                    href={`https://wa.me/${whatsapp}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#25D366] text-white rounded-full font-semibold hover:bg-[#20BD5A] transition-colors"
                                >
                                    <MessageCircle className="w-5 h-5" />
                                    WhatsApp
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Links */}
            <section className="py-16 bg-amber-50/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Ready to <span className="text-amber-600">Book</span>?
                        </h2>
                    </div>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            href="/rooms"
                            className="px-6 py-3 bg-white rounded-xl font-semibold text-gray-900 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
                        >
                            View Rooms
                        </Link>
                        <Link
                            href="/booking"
                            className="px-6 py-3 bg-amber-600 text-white rounded-xl font-semibold shadow-sm hover:bg-amber-700 transition-all hover:-translate-y-1"
                        >
                            <Calendar className="w-5 h-5 inline mr-2" />
                            Book Now
                        </Link>
                        <Link
                            href="/contact"
                            className="px-6 py-3 bg-white rounded-xl font-semibold text-gray-900 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
                        >
                            Contact Us
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
}
