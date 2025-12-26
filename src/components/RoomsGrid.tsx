"use client";

import Link from "next/link";
import { BedDouble, Users, Maximize2 } from "lucide-react";
import { useEffect, useState } from "react";

interface RoomType {
    _id: string;
    name: string;
    slug: string;
    shortDescription: string;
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
    pricing: {
        basePrice: number;
        currency: string;
    };
    images: string[];
}

export default function RoomsGrid() {
    const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchRooms() {
            try {
                const response = await fetch('/api/room-types');
                const result = await response.json();
                if (result.success) {
                    setRoomTypes(result.data.slice(0, 4)); // Show first 4 rooms
                }
            } catch (error) {
                console.error('Error fetching room types:', error);
            } finally {
                setLoading(false);
            }
        }
        fetchRooms();
    }, []);

    if (loading) {
        return (
            <section className="py-20 bg-gradient-to-b from-white to-amber-50/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <div className="animate-pulse">
                            <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-4"></div>
                            <div className="h-12 bg-gray-200 rounded w-96 mx-auto"></div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="py-20 bg-gradient-to-b from-white to-amber-50/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                        Our Rooms
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                        Comfortable Accommodations <span className="text-amber-600">For Every Guest</span>
                    </h2>
                    <p className="text-lg text-gray-600">
                        From elegant deluxe rooms to luxurious suites, find the perfect space for your stay.
                    </p>
                </div>

                {/* Rooms Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {roomTypes.map((room, index) => (
                        <Link
                            key={room._id}
                            href={`/rooms/${room.slug}`}
                            className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2"
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            {/* Room Image */}
                            <div className="aspect-[4/3] relative overflow-hidden">
                                {room.images && room.images[0] ? (
                                    <img
                                        src={room.images[0]}
                                        alt={room.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                                        <BedDouble className="w-12 h-12 text-amber-400" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                                {/* Price Badge */}
                                <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full">
                                    <span className="text-amber-700 font-bold">₹{room.pricing.basePrice.toLocaleString()}</span>
                                    <span className="text-gray-500 text-sm">/night</span>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-5">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-amber-600 transition-colors">
                                    {room.name}
                                </h3>
                                <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                                    {room.shortDescription}
                                </p>

                                {/* Room Features */}
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                    <div className="flex items-center gap-1">
                                        <Users className="w-4 h-4" />
                                        <span>{room.capacity.maxOccupancy}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Maximize2 className="w-4 h-4" />
                                        <span>{room.size.value} {room.size.unit}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <BedDouble className="w-4 h-4" />
                                        <span className="capitalize">{room.bedType}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Hover Arrow */}
                            <div className="absolute bottom-5 right-5 w-10 h-10 bg-amber-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* View All Button */}
                <div className="text-center mt-12">
                    <Link
                        href="/rooms"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-white border-2 border-amber-600 text-amber-600 rounded-full font-semibold hover:bg-amber-600 hover:text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-600/25"
                    >
                        View All Rooms
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </Link>
                </div>
            </div>
        </section>
    );
}
