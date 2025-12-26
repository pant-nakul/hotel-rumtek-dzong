import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Phone, Mail, MapPin, Clock, MessageCircle, Navigation, Calendar, Star, Mountain } from "lucide-react";
import { getHotelData } from "@/lib/hotelApi";

export const metadata: Metadata = {
    title: "Contact Us | Hotel Rumtek Dzong - Gangtok, Sikkim",
    description:
        "Contact Hotel Rumtek Dzong in Gangtok, Sikkim. Phone, WhatsApp, email, and directions. Near Rumtek Monastery with stunning Himalayan views.",
};

export default async function ContactPage() {
    const hotelData = await getHotelData();
    const hotel = hotelData?.hotel;

    // Helper to get visible value
    const getVisible = <T,>(field: { value: T; visible: boolean } | undefined, fallback: T): T | null => {
        if (!field || !field.visible) return null;
        return field.value;
    };

    // Hotel info with visibility
    const hotelName = getVisible(hotel?.name, 'Hotel Rumtek Dzong') || 'Hotel Rumtek Dzong';
    const phone = getVisible(hotel?.phone, '');
    const email = getVisible(hotel?.email, '');
    const whatsapp = getVisible(hotel?.whatsapp, '');
    const mapUrl = getVisible(hotel?.mapUrl, '');
    const mapEmbed = getVisible(hotel?.mapEmbed, '');
    const address = hotel?.address?.visible ? hotel.address.value : null;
    const timings = hotel?.timings?.visible ? hotel.timings.value : null;
    const parking = getVisible(hotel?.parking, '');

    return (
        <>
            {/* Hero */}
            <section className="py-20 bg-gradient-to-b from-amber-50/50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                        Contact Us
                    </span>
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
                        Get in <span className="text-amber-600">Touch</span>
                    </h1>
                    <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                        We&apos;re here to help with your booking inquiries, travel arrangements, and any questions about your stay at {hotelName}.
                    </p>
                </div>
            </section>

            {/* Contact Cards */}
            <section className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Phone */}
                        {phone && (
                            <a
                                href={`tel:${phone}`}
                                className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-amber-300 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center"
                            >
                                <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-amber-600 transition-colors">
                                    <Phone className="w-7 h-7 text-amber-600 group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-1">Phone</h3>
                                <p className="text-amber-600 font-medium">{phone}</p>
                            </a>
                        )}

                        {/* WhatsApp */}
                        {whatsapp && (
                            <a
                                href={`https://wa.me/${whatsapp}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-[#25D366] shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center"
                            >
                                <div className="w-14 h-14 bg-[#25D366]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-[#25D366] transition-colors">
                                    <MessageCircle className="w-7 h-7 text-[#25D366] group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-1">WhatsApp</h3>
                                <p className="text-[#25D366] font-medium">Chat with us</p>
                            </a>
                        )}

                        {/* Email */}
                        {email && (
                            <a
                                href={`mailto:${email}`}
                                className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-amber-300 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center"
                            >
                                <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-amber-600 transition-colors">
                                    <Mail className="w-7 h-7 text-amber-600 group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                                <p className="text-amber-600 font-medium text-sm">{email}</p>
                            </a>
                        )}

                        {/* Directions */}
                        {mapUrl && (
                            <a
                                href={mapUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-amber-300 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center"
                            >
                                <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-amber-600 transition-colors">
                                    <Navigation className="w-7 h-7 text-amber-600 group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-1">Directions</h3>
                                <p className="text-amber-600 font-medium">Get directions</p>
                            </a>
                        )}
                    </div>
                </div>
            </section>

            {/* Map & Details */}
            <section className="py-16 bg-gradient-to-b from-white to-amber-50/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Map */}
                        <div className="bg-white rounded-3xl shadow-lg overflow-hidden h-[450px]">
                            {mapEmbed ? (
                                <iframe
                                    src={mapEmbed}
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title="Hotel Rumtek Dzong Location"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                                    <div className="text-center p-8">
                                        <MapPin className="w-16 h-16 text-amber-600 mx-auto mb-4" />
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">Find Us</h3>
                                        <p className="text-gray-600">Near Rumtek Monastery, Gangtok, Sikkim</p>
                                        {mapUrl && (
                                            <a
                                                href={mapUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 mt-4 px-6 py-3 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-700 transition-colors"
                                            >
                                                Open in Google Maps
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Details */}
                        <div className="space-y-6">
                            {/* Address */}
                            {address && (
                                <div className="bg-white rounded-2xl p-6 shadow-sm">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
                                            <MapPin className="w-6 h-6 text-amber-600" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-2">Hotel Address</h3>
                                            <p className="text-gray-600">{address.line1}</p>
                                            <p className="text-gray-600">{address.line2}</p>
                                            <p className="text-gray-600">{address.city}, {address.state} - {address.pincode}</p>
                                            <p className="text-gray-600">{address.country}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Timings */}
                            {timings && (
                                <div className="bg-white rounded-2xl p-6 shadow-sm">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
                                            <Clock className="w-6 h-6 text-amber-600" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-900 mb-3">Hotel Timings</h3>
                                            <div className="space-y-2">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Check-in</span>
                                                    <span className="font-medium text-amber-600">{timings.checkIn}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Check-out</span>
                                                    <span className="font-medium text-amber-600">{timings.checkOut}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Front Desk</span>
                                                    <span className="font-medium text-gray-900">{timings.frontDesk}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Parking */}
                            {parking && (
                                <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
                                    <p className="text-amber-700 font-medium">
                                        🚗 {parking}
                                    </p>
                                </div>
                            )}

                            {/* Quick Booking */}
                            <div className="bg-gradient-to-r from-amber-600 to-amber-700 rounded-2xl p-6 text-white">
                                <h3 className="font-semibold mb-2 flex items-center gap-2">
                                    <Calendar className="w-5 h-5" />
                                    Ready to Book?
                                </h3>
                                <p className="text-white/90 text-sm mb-4">
                                    Book directly with us for the best rates and personalized service.
                                </p>
                                <div className="flex gap-3">
                                    <Link
                                        href="/booking"
                                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-white text-amber-700 rounded-xl font-semibold hover:bg-amber-50 transition-colors"
                                    >
                                        Book Now
                                    </Link>
                                    {phone && (
                                        <a
                                            href={`tel:${phone}`}
                                            className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-white/20 text-white rounded-xl font-semibold hover:bg-white/30 transition-colors"
                                        >
                                            <Phone className="w-4 h-4" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* How to Reach */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                            Travel Info
                        </span>
                        <h2 className="text-3xl font-bold text-gray-900">
                            How to <span className="text-amber-600">Reach Us</span>
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-amber-50 rounded-2xl p-6 text-center">
                            <div className="w-14 h-14 bg-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl">✈️</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">By Air</h3>
                            <p className="text-gray-600 text-sm">
                                Nearest airport is Bagdogra Airport (IXB), approximately 4-5 hours drive. We can arrange airport transfers.
                            </p>
                        </div>

                        <div className="bg-amber-50 rounded-2xl p-6 text-center">
                            <div className="w-14 h-14 bg-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl">🚂</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">By Train</h3>
                            <p className="text-gray-600 text-sm">
                                New Jalpaiguri (NJP) is the nearest railway station, about 4-5 hours from the hotel. Taxis available from the station.
                            </p>
                        </div>

                        <div className="bg-amber-50 rounded-2xl p-6 text-center">
                            <div className="w-14 h-14 bg-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl">🚗</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">By Road</h3>
                            <p className="text-gray-600 text-sm">
                                Well-connected by road from Siliguri and Gangtok. The hotel is just 5 minutes from Rumtek Monastery.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Nearby Attractions */}
            <section className="py-16 bg-gradient-to-b from-amber-50/50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                            Nearby
                        </span>
                        <h2 className="text-3xl font-bold text-gray-900">
                            Popular <span className="text-amber-600">Attractions</span>
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { name: "Rumtek Monastery", distance: "5 min drive", icon: "🏛️" },
                            { name: "Gangtok City", distance: "30 min drive", icon: "🌆" },
                            { name: "Tsomgo Lake", distance: "2 hrs drive", icon: "🏔️" },
                            { name: "Nathula Pass", distance: "3 hrs drive", icon: "🗻" },
                        ].map((attraction, index) => (
                            <div key={index} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                                <span className="text-3xl mb-3 block">{attraction.icon}</span>
                                <h3 className="font-semibold text-gray-900">{attraction.name}</h3>
                                <p className="text-sm text-amber-600">{attraction.distance}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
