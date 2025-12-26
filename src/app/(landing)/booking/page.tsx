import { Metadata } from "next";
import Link from "next/link";
import {
    Calendar, Phone, BedDouble, Users, Star, Clock,
    MapPin, MessageCircle, Check, Mountain, Coffee, Wifi,
    Car, UtensilsCrossed
} from "lucide-react";
import { getHotelData } from "@/lib/hotelApi";

export const metadata: Metadata = {
    title: "Book Your Stay | Hotel Rumtek Dzong - Gangtok, Sikkim",
    description:
        "Book your room at Hotel Rumtek Dzong, Gangtok. Stunning Himalayan views, comfortable rooms, and authentic Sikkimese hospitality. Contact us for reservations.",
};

interface RoomType {
    _id: string;
    name: string;
    slug: string;
    shortDescription: string;
    capacity: {
        maxOccupancy: number;
    };
    size: {
        value: number;
        unit: string;
    };
    bedType: string;
    pricing: {
        basePrice: number;
    };
    images: string[];
}

async function getRoomTypes(): Promise<RoomType[]> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
        const response = await fetch(`${baseUrl}/api/room-types`, {
            next: { revalidate: 3600, tags: ['room-types'] }
        });
        if (!response.ok) return [];
        const result = await response.json();
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error fetching room types:', error);
        return [];
    }
}

export default async function BookingPage() {
    const [hotelData, roomTypes] = await Promise.all([
        getHotelData(),
        getRoomTypes()
    ]);

    const hotelName = hotelData?.hotel?.name?.visible ? hotelData.hotel.name.value : 'Hotel Rumtek Dzong';
    const phone = hotelData?.hotel?.phone?.visible ? hotelData.hotel.phone.value : null;
    const whatsapp = hotelData?.hotel?.whatsapp?.visible ? hotelData.hotel.whatsapp.value : null;
    const email = hotelData?.hotel?.email?.visible ? hotelData.hotel.email.value : null;
    const checkIn = hotelData?.hotel?.timings?.visible ? hotelData.hotel.timings.value.checkIn : '2:00 PM';
    const checkOut = hotelData?.hotel?.timings?.visible ? hotelData.hotel.timings.value.checkOut : '11:00 AM';
    const address = hotelData?.hotel?.address?.visible ? hotelData.hotel.address.value : null;

    return (
        <>
            {/* Hero Section */}
            <section className="relative py-24 bg-gradient-to-b from-amber-50/50 to-white overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-5">
                    <div className="absolute top-0 left-0 w-full h-full" style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d97706' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    }} />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-4xl mx-auto">
                        <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                            <Calendar className="w-4 h-4 inline mr-2" />
                            Book Your Stay
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
                            Reserve Your <span className="text-amber-600">Mountain Retreat</span>
                        </h1>
                        <p className="text-xl text-gray-600 leading-relaxed">
                            Book directly with us for the best rates and personalized service.
                            Contact us via phone or WhatsApp for instant confirmation.
                        </p>
                    </div>
                </div>
            </section>

            {/* Booking Options */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">
                            How to <span className="text-amber-600">Book</span>
                        </h2>
                        <p className="text-lg text-gray-600">
                            Choose your preferred way to make a reservation
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {/* Phone */}
                        {phone && (
                            <a
                                href={`tel:${phone}`}
                                className="group bg-gradient-to-br from-amber-500 to-amber-700 rounded-3xl p-8 text-white text-center hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
                            >
                                <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-white/30 transition-colors">
                                    <Phone className="w-10 h-10" />
                                </div>
                                <h3 className="text-2xl font-bold mb-2">Call Us</h3>
                                <p className="text-white/90 mb-4">Speak directly with our team</p>
                                <p className="text-xl font-semibold">{phone}</p>
                            </a>
                        )}

                        {/* WhatsApp */}
                        {whatsapp && (
                            <a
                                href={`https://wa.me/${whatsapp}?text=Hi, I would like to book a room at ${hotelName}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-3xl p-8 text-white text-center hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
                            >
                                <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-white/30 transition-colors">
                                    <MessageCircle className="w-10 h-10" />
                                </div>
                                <h3 className="text-2xl font-bold mb-2">WhatsApp</h3>
                                <p className="text-white/90 mb-4">Quick responses, easy booking</p>
                                <p className="text-xl font-semibold">Chat Now →</p>
                            </a>
                        )}

                        {/* Email */}
                        {email && (
                            <a
                                href={`mailto:${email}?subject=Room Booking Inquiry at ${hotelName}`}
                                className="group bg-gradient-to-br from-gray-700 to-gray-900 rounded-3xl p-8 text-white text-center hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
                            >
                                <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-white/30 transition-colors">
                                    <Calendar className="w-10 h-10" />
                                </div>
                                <h3 className="text-2xl font-bold mb-2">Email</h3>
                                <p className="text-white/90 mb-4">Send us your requirements</p>
                                <p className="text-lg font-semibold">{email}</p>
                            </a>
                        )}
                    </div>
                </div>
            </section>

            {/* Room Types */}
            {roomTypes.length > 0 && (
                <section className="py-16 bg-gradient-to-b from-amber-50/50 to-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                                Our Rooms
                            </span>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">
                                Choose Your <span className="text-amber-600">Room</span>
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {roomTypes.map((room) => (
                                <div
                                    key={room._id}
                                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
                                >
                                    <div className="aspect-[4/3] relative overflow-hidden">
                                        {room.images && room.images[0] ? (
                                            <img
                                                src={room.images[0]}
                                                alt={room.name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                                                <BedDouble className="w-12 h-12 text-amber-400" />
                                            </div>
                                        )}
                                        <div className="absolute top-3 right-3 px-3 py-1 bg-amber-600 text-white rounded-full text-sm font-bold">
                                            ₹{room.pricing.basePrice.toLocaleString()}
                                        </div>
                                    </div>
                                    <div className="p-5">
                                        <h3 className="font-bold text-gray-900 mb-2">{room.name}</h3>
                                        <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
                                            <span className="flex items-center gap-1">
                                                <Users className="w-4 h-4" />
                                                {room.capacity.maxOccupancy}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <BedDouble className="w-4 h-4" />
                                                {room.bedType}
                                            </span>
                                        </div>
                                        <Link
                                            href={`/rooms/${room.slug}`}
                                            className="block w-full text-center py-2 px-4 border-2 border-amber-600 text-amber-600 rounded-xl font-semibold hover:bg-amber-600 hover:text-white transition-colors"
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Booking Information */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12">
                        {/* What to Include */}
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                What to Include in Your Booking Request
                            </h2>
                            <div className="space-y-4">
                                {[
                                    "Check-in and check-out dates",
                                    "Number of guests (adults and children)",
                                    "Preferred room type",
                                    "Any special requests or requirements",
                                    "Contact number for confirmation",
                                ].map((item, index) => (
                                    <div key={index} className="flex items-start gap-3">
                                        <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                                            <Check className="w-4 h-4 text-amber-600" />
                                        </div>
                                        <span className="text-gray-700">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Hotel Info */}
                        <div className="bg-amber-50 rounded-3xl p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                Hotel Information
                            </h2>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <Clock className="w-5 h-5 text-amber-600" />
                                    <div>
                                        <span className="text-gray-600">Check-in:</span>
                                        <span className="font-semibold text-gray-900 ml-2">{checkIn}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Clock className="w-5 h-5 text-amber-600" />
                                    <div>
                                        <span className="text-gray-600">Check-out:</span>
                                        <span className="font-semibold text-gray-900 ml-2">{checkOut}</span>
                                    </div>
                                </div>
                                {address && (
                                    <div className="flex items-start gap-3">
                                        <MapPin className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                                        <div>
                                            <span className="text-gray-600 block">Location:</span>
                                            <span className="text-gray-900">{address.line2}, {address.city}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-amber-200 mt-6 pt-6">
                                <h3 className="font-semibold text-gray-900 mb-3">Included in All Rooms:</h3>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="flex items-center gap-2 text-gray-700">
                                        <Wifi className="w-4 h-4 text-amber-600" />
                                        Free WiFi
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700">
                                        <Car className="w-4 h-4 text-amber-600" />
                                        Free Parking
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700">
                                        <UtensilsCrossed className="w-4 h-4 text-amber-600" />
                                        Room Service
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700">
                                        <Mountain className="w-4 h-4 text-amber-600" />
                                        Mountain Views
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Book Direct */}
            <section className="py-16 bg-gray-900 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">
                            Why Book <span className="text-amber-500">Directly</span> With Us?
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-4 gap-6">
                        {[
                            { icon: <Star className="w-8 h-8" />, title: "Best Rate Guarantee", desc: "Get the lowest price available" },
                            { icon: <Phone className="w-8 h-8" />, title: "Personal Service", desc: "Direct communication with our team" },
                            { icon: <Calendar className="w-8 h-8" />, title: "Flexible Booking", desc: "Easy modifications and cancellations" },
                            { icon: <Coffee className="w-8 h-8" />, title: "Special Requests", desc: "We accommodate your needs" },
                        ].map((item, index) => (
                            <div key={index} className="text-center p-6">
                                <div className="w-16 h-16 bg-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    {item.icon}
                                </div>
                                <h3 className="font-semibold mb-2">{item.title}</h3>
                                <p className="text-gray-400 text-sm">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-16 bg-gradient-to-r from-amber-600 to-amber-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
                    <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                        Ready to Experience {hotelName}?
                    </h2>
                    <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                        Contact us now to book your perfect mountain retreat. Our team is ready to assist you.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        {phone && (
                            <a
                                href={`tel:${phone}`}
                                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-amber-700 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300"
                            >
                                <Phone className="w-5 h-5" />
                                {phone}
                            </a>
                        )}
                        {whatsapp && (
                            <a
                                href={`https://wa.me/${whatsapp}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#25D366] text-white rounded-full font-semibold text-lg hover:bg-[#128C7E] transition-all duration-300"
                            >
                                <MessageCircle className="w-5 h-5" />
                                WhatsApp Us
                            </a>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}
