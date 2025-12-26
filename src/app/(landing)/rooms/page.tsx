import { Metadata } from "next";
import Link from "next/link";
import { BedDouble, Users, Maximize2, Star, Calendar, Phone, Wifi, Car, Coffee, Mountain, Check } from "lucide-react";
import { getHotelData } from "@/lib/hotelApi";

export const metadata: Metadata = {
    title: "Rooms & Suites | Hotel Rumtek Dzong - Gangtok, Sikkim",
    description:
        "Explore our comfortable rooms and luxurious suites at Hotel Rumtek Dzong. From deluxe rooms to mountain view suites, find your perfect stay with stunning Himalayan views.",
};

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
    };
    amenities?: string[];
    images: string[];
    isActive?: boolean;
}

async function getRoomTypes(): Promise<RoomType[]> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
        const response = await fetch(`${baseUrl}/api/room-types`, {
            next: {
                revalidate: 3600,
                tags: ['room-types']
            }
        });

        if (!response.ok) {
            console.error('Failed to fetch room types:', response.status);
            return [];
        }

        const result = await response.json();
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error fetching room types:', error);
        return [];
    }
}

export default async function RoomsPage() {
    const [roomTypes, hotelData] = await Promise.all([
        getRoomTypes(),
        getHotelData()
    ]);

    const hotelName = hotelData?.hotel?.name?.visible ? hotelData.hotel.name.value : 'Hotel Rumtek Dzong';
    const phone = hotelData?.hotel?.phone?.visible ? hotelData.hotel.phone.value : null;
    const whatsapp = hotelData?.hotel?.whatsapp?.visible ? hotelData.hotel.whatsapp.value : null;

    // Common room amenities icons
    const amenityIcons: Record<string, React.ReactNode> = {
        'wifi': <Wifi className="w-4 h-4" />,
        'free wifi': <Wifi className="w-4 h-4" />,
        'parking': <Car className="w-4 h-4" />,
        'breakfast': <Coffee className="w-4 h-4" />,
        'mountain view': <Mountain className="w-4 h-4" />,
    };

    return (
        <>
            {/* Hero Section */}
            <section className="relative py-24 bg-gradient-to-b from-amber-50/50 to-white overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 pointer-events-none opacity-5">
                    <div className="absolute top-0 left-0 w-full h-full" style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d97706' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    }} />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-4xl mx-auto">
                        <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                            Our Accommodations
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
                            Comfortable <span className="text-amber-600">Rooms & Suites</span>
                        </h1>
                        <p className="text-xl text-gray-600 leading-relaxed">
                            Experience the perfect blend of comfort and Himalayan beauty. Each room at {hotelName} offers
                            stunning views, modern amenities, and the warmth of authentic Sikkimese hospitality.
                        </p>
                    </div>

                    {/* Quick Stats */}
                    <div className="mt-12 flex flex-wrap justify-center gap-8">
                        <div className="flex items-center gap-3 px-6 py-3 bg-white rounded-xl shadow-sm">
                            <BedDouble className="w-6 h-6 text-amber-600" />
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{roomTypes.length}</p>
                                <p className="text-sm text-gray-500">Room Types</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 px-6 py-3 bg-white rounded-xl shadow-sm">
                            <Star className="w-6 h-6 text-amber-600 fill-amber-600" />
                            <div>
                                <p className="text-2xl font-bold text-gray-900">4-Star</p>
                                <p className="text-sm text-gray-500">Quality</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 px-6 py-3 bg-white rounded-xl shadow-sm">
                            <Mountain className="w-6 h-6 text-amber-600" />
                            <div>
                                <p className="text-2xl font-bold text-gray-900">Himalayan</p>
                                <p className="text-sm text-gray-500">Views</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Rooms Grid */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {roomTypes.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {roomTypes.map((room, index) => (
                                <div
                                    key={room._id}
                                    className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100"
                                >
                                    <div className="grid md:grid-cols-2">
                                        {/* Room Image */}
                                        <div className="aspect-[4/3] md:aspect-auto relative overflow-hidden">
                                            {room.images && room.images[0] ? (
                                                <img
                                                    src={room.images[0]}
                                                    alt={room.name}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                                />
                                            ) : (
                                                <div className="w-full h-full min-h-[300px] bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                                                    <BedDouble className="w-16 h-16 text-amber-400" />
                                                </div>
                                            )}
                                            {/* Price Badge */}
                                            <div className="absolute top-4 left-4 px-4 py-2 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg">
                                                <p className="text-amber-700 font-bold text-lg">
                                                    ₹{room.pricing.basePrice.toLocaleString()}
                                                </p>
                                                <p className="text-gray-500 text-sm">per night</p>
                                            </div>
                                        </div>

                                        {/* Room Details */}
                                        <div className="p-6 md:p-8 flex flex-col justify-between">
                                            <div>
                                                <h2 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-amber-600 transition-colors">
                                                    {room.name}
                                                </h2>
                                                <p className="text-gray-600 mb-4 line-clamp-2">
                                                    {room.shortDescription || room.description}
                                                </p>

                                                {/* Room Features */}
                                                <div className="flex flex-wrap gap-4 mb-6">
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Users className="w-5 h-5 text-amber-600" />
                                                        <span>{room.capacity.maxOccupancy} Guests</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Maximize2 className="w-5 h-5 text-amber-600" />
                                                        <span>{room.size.value} {room.size.unit}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <BedDouble className="w-5 h-5 text-amber-600" />
                                                        <span className="capitalize">{room.bedType} Bed</span>
                                                    </div>
                                                </div>

                                                {/* Amenities Preview */}
                                                {room.amenities && room.amenities.length > 0 && (
                                                    <div className="border-t pt-4 mb-6">
                                                        <div className="flex flex-wrap gap-2">
                                                            {room.amenities.slice(0, 4).map((amenity, i) => (
                                                                <span
                                                                    key={i}
                                                                    className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-sm"
                                                                >
                                                                    <Check className="w-3 h-3" />
                                                                    {amenity}
                                                                </span>
                                                            ))}
                                                            {room.amenities.length > 4 && (
                                                                <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                                                                    +{room.amenities.length - 4} more
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* CTA Buttons */}
                                            <div className="flex gap-3">
                                                <Link
                                                    href={`/rooms/${room.slug}`}
                                                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition-all duration-300"
                                                >
                                                    View Details
                                                </Link>
                                                <Link
                                                    href="/booking"
                                                    className="inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-amber-600 text-amber-600 rounded-xl font-semibold hover:bg-amber-600 hover:text-white transition-all duration-300"
                                                >
                                                    <Calendar className="w-5 h-5" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        /* Empty State */
                        <div className="text-center py-16">
                            <BedDouble className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Rooms Coming Soon</h3>
                            <p className="text-gray-600 mb-6">We&apos;re preparing our room listings. Please check back soon!</p>
                            {phone && (
                                <a
                                    href={`tel:${phone}`}
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition-all"
                                >
                                    <Phone className="w-5 h-5" />
                                    Contact Us for Availability
                                </a>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* Why Book With Us */}
            <section className="py-20 bg-gradient-to-b from-amber-50/50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                            Why Choose Us
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                            Your Perfect <span className="text-amber-600">Mountain Retreat</span>
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            {
                                icon: <Mountain className="w-8 h-8 text-white" />,
                                title: "Himalayan Views",
                                description: "Wake up to breathtaking panoramic views of the majestic peaks"
                            },
                            {
                                icon: <Star className="w-8 h-8 text-white" />,
                                title: "Premium Comfort",
                                description: "Modern amenities with authentic Sikkimese hospitality"
                            },
                            {
                                icon: <Coffee className="w-8 h-8 text-white" />,
                                title: "Local Cuisine",
                                description: "Savor authentic flavors at our garden restaurant"
                            },
                            {
                                icon: <Calendar className="w-8 h-8 text-white" />,
                                title: "Flexible Booking",
                                description: "Easy online booking with free cancellation options"
                            }
                        ].map((item, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-2xl p-6 text-center shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
                            >
                                <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    {item.icon}
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                                <p className="text-gray-600 text-sm">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-amber-600 to-amber-800 relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 pointer-events-none opacity-10">
                    <div className="absolute top-0 left-0 w-full h-full" style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    }} />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center text-white">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                            Ready to Book Your Stay?
                        </h2>
                        <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
                            Contact us directly for the best rates and personalized service. We&apos;re here to make your stay unforgettable.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                href="/booking"
                                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-amber-700 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300 hover:-translate-y-1 shadow-lg"
                            >
                                <Calendar className="w-5 h-5" />
                                Book Online
                            </Link>
                            {whatsapp && (
                                <a
                                    href={`https://wa.me/${whatsapp}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-white text-white rounded-full font-semibold text-lg hover:bg-white hover:text-amber-700 transition-all duration-300 hover:-translate-y-1"
                                >
                                    <Phone className="w-5 h-5" />
                                    WhatsApp Us
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
