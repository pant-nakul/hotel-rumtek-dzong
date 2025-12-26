import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
    BedDouble, Users, Maximize2, Check, Calendar, Phone,
    ArrowLeft, Wifi, Wind, Tv, Star, Mountain, Coffee,
    Bath, Shirt, Clock, ShieldCheck
} from "lucide-react";
import { getHotelData } from "@/lib/hotelApi";

interface RoomType {
    _id: string;
    name: string;
    slug: string;
    shortDescription: string;
    description?: string;
    capacity: {
        adults: number;
        children: number;
        maxOccupancy: number;
    };
    size: {
        value: number;
        unit: string;
    };
    bedType: string;
    numberOfBeds?: number;
    pricing: {
        basePrice: number;
        currency: string;
        taxPercent?: number;
        extraPersonCharge?: number;
    };
    amenities?: string[];
    images: string[];
    isActive?: boolean;
}

interface Props {
    params: Promise<{ slug: string }>;
}

async function getRoomType(slug: string): Promise<RoomType | null> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
        const response = await fetch(`${baseUrl}/api/room-types?slug=${slug}`, {
            next: {
                revalidate: 3600,
                tags: ['room-types']
            }
        });

        if (!response.ok) {
            return null;
        }

        const result = await response.json();
        if (result.success && result.data) {
            // If data is an array, find the matching room
            if (Array.isArray(result.data)) {
                return result.data.find((r: RoomType) => r.slug === slug) || null;
            }
            return result.data;
        }
        return null;
    } catch (error) {
        console.error('Error fetching room type:', error);
        return null;
    }
}

async function getAllRoomTypes(): Promise<RoomType[]> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
        const response = await fetch(`${baseUrl}/api/room-types`, {
            next: {
                revalidate: 3600,
                tags: ['room-types']
            }
        });

        if (!response.ok) return [];
        const result = await response.json();
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error fetching room types:', error);
        return [];
    }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const resolvedParams = await params;
    const room = await getRoomType(resolvedParams.slug);

    if (!room) {
        return {
            title: "Room Not Found | Hotel Rumtek Dzong",
        };
    }

    return {
        title: `${room.name} | Hotel Rumtek Dzong - Gangtok, Sikkim`,
        description: room.shortDescription || room.description || `Book our ${room.name} at Hotel Rumtek Dzong. ${room.size.value} ${room.size.unit}, accommodates ${room.capacity.maxOccupancy} guests. Starting at ₹${room.pricing.basePrice}/night.`,
    };
}

// Get icon for an amenity
function getAmenityIcon(amenity: string) {
    const lowerAmenity = amenity.toLowerCase();
    if (lowerAmenity.includes('wifi') || lowerAmenity.includes('internet')) return <Wifi className="w-5 h-5" />;
    if (lowerAmenity.includes('ac') || lowerAmenity.includes('air') || lowerAmenity.includes('heater')) return <Wind className="w-5 h-5" />;
    if (lowerAmenity.includes('tv') || lowerAmenity.includes('television')) return <Tv className="w-5 h-5" />;
    if (lowerAmenity.includes('bath') || lowerAmenity.includes('shower')) return <Bath className="w-5 h-5" />;
    if (lowerAmenity.includes('laundry') || lowerAmenity.includes('iron')) return <Shirt className="w-5 h-5" />;
    if (lowerAmenity.includes('coffee') || lowerAmenity.includes('tea') || lowerAmenity.includes('kettle')) return <Coffee className="w-5 h-5" />;
    if (lowerAmenity.includes('view') || lowerAmenity.includes('balcony')) return <Mountain className="w-5 h-5" />;
    if (lowerAmenity.includes('24') || lowerAmenity.includes('service')) return <Clock className="w-5 h-5" />;
    if (lowerAmenity.includes('safe') || lowerAmenity.includes('locker')) return <ShieldCheck className="w-5 h-5" />;
    return <Check className="w-5 h-5" />;
}

export default async function RoomDetailPage({ params }: Props) {
    const resolvedParams = await params;
    const [room, allRooms, hotelData] = await Promise.all([
        getRoomType(resolvedParams.slug),
        getAllRoomTypes(),
        getHotelData()
    ]);

    if (!room) {
        notFound();
    }

    const hotelName = hotelData?.hotel?.name?.visible ? hotelData.hotel.name.value : 'Hotel Rumtek Dzong';
    const phone = hotelData?.hotel?.phone?.visible ? hotelData.hotel.phone.value : null;
    const whatsapp = hotelData?.hotel?.whatsapp?.visible ? hotelData.hotel.whatsapp.value : null;
    const checkIn = hotelData?.hotel?.timings?.visible ? hotelData.hotel.timings.value.checkIn : '2:00 PM';
    const checkOut = hotelData?.hotel?.timings?.visible ? hotelData.hotel.timings.value.checkOut : '11:00 AM';

    // Other rooms for recommendations
    const otherRooms = allRooms.filter(r => r.slug !== room.slug).slice(0, 3);

    return (
        <>
            {/* Breadcrumb */}
            <div className="bg-amber-50/50 py-4 border-b border-amber-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex items-center gap-2 text-sm">
                        <Link href="/" className="text-gray-500 hover:text-amber-600 transition-colors">Home</Link>
                        <span className="text-gray-300">/</span>
                        <Link href="/rooms" className="text-gray-500 hover:text-amber-600 transition-colors">Rooms</Link>
                        <span className="text-gray-300">/</span>
                        <span className="text-amber-600 font-medium">{room.name}</span>
                    </nav>
                </div>
            </div>

            {/* Room Hero */}
            <section className="py-8 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Image Gallery */}
                        <div className="space-y-4">
                            {/* Main Image */}
                            <div className="aspect-[4/3] rounded-3xl overflow-hidden relative bg-gradient-to-br from-amber-100 to-amber-200">
                                {room.images && room.images[0] ? (
                                    <img
                                        src={room.images[0]}
                                        alt={room.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <BedDouble className="w-24 h-24 text-amber-400" />
                                    </div>
                                )}
                            </div>

                            {/* Thumbnail Gallery */}
                            {room.images && room.images.length > 1 && (
                                <div className="grid grid-cols-4 gap-3">
                                    {room.images.slice(1, 5).map((image, index) => (
                                        <div key={index} className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                                            <img
                                                src={image}
                                                alt={`${room.name} ${index + 2}`}
                                                className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Room Info */}
                        <div className="lg:pl-8">
                            <div className="sticky top-24">
                                {/* Room Type Badge */}
                                <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                                    {room.bedType} Bed
                                </span>

                                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                                    {room.name}
                                </h1>

                                {/* Rating */}
                                <div className="flex items-center gap-1 mb-4">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className="w-5 h-5 text-amber-500 fill-amber-500" />
                                    ))}
                                    <span className="ml-2 text-gray-600">Premium Quality</span>
                                </div>

                                <p className="text-lg text-gray-600 mb-6">
                                    {room.description || room.shortDescription}
                                </p>

                                {/* Key Features */}
                                <div className="grid grid-cols-3 gap-4 mb-6">
                                    <div className="bg-amber-50 rounded-xl p-4 text-center">
                                        <Users className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">Up to</p>
                                        <p className="font-semibold text-gray-900">{room.capacity.maxOccupancy} Guests</p>
                                    </div>
                                    <div className="bg-amber-50 rounded-xl p-4 text-center">
                                        <Maximize2 className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">Room Size</p>
                                        <p className="font-semibold text-gray-900">{room.size.value} {room.size.unit}</p>
                                    </div>
                                    <div className="bg-amber-50 rounded-xl p-4 text-center">
                                        <BedDouble className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">Bed Type</p>
                                        <p className="font-semibold text-gray-900 capitalize">{room.bedType}</p>
                                    </div>
                                </div>

                                {/* Price Box */}
                                <div className="bg-gradient-to-r from-amber-600 to-amber-700 rounded-2xl p-6 text-white mb-6">
                                    <div className="flex items-end gap-2 mb-2">
                                        <span className="text-4xl font-bold">₹{room.pricing.basePrice.toLocaleString()}</span>
                                        <span className="text-white/80 pb-1">/ night</span>
                                    </div>
                                    {room.pricing.taxPercent && (
                                        <p className="text-sm text-white/80">+ {room.pricing.taxPercent}% taxes</p>
                                    )}
                                    {room.pricing.extraPersonCharge && (
                                        <p className="text-sm text-white/80">Extra person: ₹{room.pricing.extraPersonCharge}/night</p>
                                    )}
                                </div>

                                {/* CTA Buttons */}
                                <div className="flex gap-3 mb-6">
                                    <Link
                                        href="/booking"
                                        className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition-all duration-300 text-lg"
                                    >
                                        <Calendar className="w-5 h-5" />
                                        Book This Room
                                    </Link>
                                    {whatsapp && (
                                        <a
                                            href={`https://wa.me/${whatsapp}?text=Hi, I'm interested in booking the ${room.name} at ${hotelName}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center gap-2 px-6 py-4 border-2 border-amber-600 text-amber-600 rounded-xl font-semibold hover:bg-amber-600 hover:text-white transition-all duration-300"
                                        >
                                            <Phone className="w-5 h-5" />
                                        </a>
                                    )}
                                </div>

                                {/* Check-in/out Info */}
                                <div className="flex items-center gap-6 text-sm text-gray-600">
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-amber-600" />
                                        <span>Check-in: {checkIn}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-amber-600" />
                                        <span>Check-out: {checkOut}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Amenities Section */}
            {room.amenities && room.amenities.length > 0 && (
                <section className="py-16 bg-gradient-to-b from-white to-amber-50/50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                                Room Amenities
                            </span>
                            <h2 className="text-3xl font-bold text-gray-900">
                                Everything You Need for a <span className="text-amber-600">Comfortable Stay</span>
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {room.amenities.map((amenity, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300"
                                >
                                    <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                                        {getAmenityIcon(amenity)}
                                    </div>
                                    <span className="text-gray-700 font-medium">{amenity}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Other Rooms */}
            {otherRooms.length > 0 && (
                <section className="py-16 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                                Explore More
                            </span>
                            <h2 className="text-3xl font-bold text-gray-900">
                                Other <span className="text-amber-600">Room Options</span>
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {otherRooms.map((otherRoom) => (
                                <Link
                                    key={otherRoom._id}
                                    href={`/rooms/${otherRoom.slug}`}
                                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100"
                                >
                                    <div className="aspect-[4/3] relative overflow-hidden">
                                        {otherRoom.images && otherRoom.images[0] ? (
                                            <img
                                                src={otherRoom.images[0]}
                                                alt={otherRoom.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                                                <BedDouble className="w-12 h-12 text-amber-400" />
                                            </div>
                                        )}
                                        <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full">
                                            <span className="text-amber-700 font-bold">₹{otherRoom.pricing.basePrice.toLocaleString()}</span>
                                            <span className="text-gray-500 text-sm">/night</span>
                                        </div>
                                    </div>
                                    <div className="p-5">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-amber-600 transition-colors">
                                            {otherRoom.name}
                                        </h3>
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <div className="flex items-center gap-1">
                                                <Users className="w-4 h-4" />
                                                <span>{otherRoom.capacity.maxOccupancy}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Maximize2 className="w-4 h-4" />
                                                <span>{otherRoom.size.value} {otherRoom.size.unit}</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <div className="text-center mt-8">
                            <Link
                                href="/rooms"
                                className="inline-flex items-center gap-2 text-amber-600 font-semibold hover:text-amber-700 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                View All Rooms
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* Contact CTA */}
            <section className="py-16 bg-gradient-to-r from-amber-600 to-amber-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
                    <h2 className="text-3xl font-bold mb-4">Have Questions About This Room?</h2>
                    <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                        Our team is here to help you with any inquiries about the {room.name} or to assist with your booking.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        {phone && (
                            <a
                                href={`tel:${phone}`}
                                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-amber-700 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300"
                            >
                                <Phone className="w-5 h-5" />
                                Call Us: {phone}
                            </a>
                        )}
                        <Link
                            href="/contact"
                            className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-white text-white rounded-full font-semibold text-lg hover:bg-white hover:text-amber-700 transition-all duration-300"
                        >
                            Contact Page
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
}
