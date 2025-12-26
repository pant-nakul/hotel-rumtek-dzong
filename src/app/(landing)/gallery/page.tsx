import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Camera, Calendar, Phone } from "lucide-react";
import { getHotelData } from "@/lib/hotelApi";

export const metadata: Metadata = {
    title: "Photo Gallery | Hotel Rumtek Dzong - Gangtok, Sikkim",
    description:
        "Browse our photo gallery showcasing Hotel Rumtek Dzong's stunning rooms, facilities, mountain views, and the beautiful surroundings of Gangtok, Sikkim.",
};

// Gallery images with categories
const galleryImages = [
    // Hotel Exterior & Views
    { src: '/hotel/hero.jpg', alt: 'Hotel Rumtek Dzong Main View', category: 'Exterior' },
    { src: '/hotel/exterior.jpg', alt: 'Hotel Exterior', category: 'Exterior' },
    { src: '/hotel/main-entrance.jpg', alt: 'Main Entrance', category: 'Exterior' },
    { src: '/hotel/hotel-side.jpg', alt: 'Hotel Side View', category: 'Exterior' },

    // Views
    { src: '/hotel/mountain-view.jpg', alt: 'Mountain View from Hotel', category: 'Views' },
    { src: '/hotel/balcony-view.jpg', alt: 'Balcony View', category: 'Views' },
    { src: '/hotel/town-view.jpg', alt: 'Gangtok Town View', category: 'Views' },

    // Rooms
    { src: '/hotel/deluxe-room.jpg', alt: 'Deluxe Room', category: 'Rooms' },
    { src: '/hotel/premium-room.jpg', alt: 'Premium Room', category: 'Rooms' },
    { src: '/hotel/suite-room.jpg', alt: 'Suite Room', category: 'Rooms' },

    // Facilities
    { src: '/hotel/lobby.jpg', alt: 'Hotel Lobby', category: 'Facilities' },
    { src: '/hotel/corridor.jpg', alt: 'Hotel Corridor', category: 'Facilities' },
    { src: '/hotel/garden-restaurant.jpg', alt: 'Garden Restaurant', category: 'Dining' },
    { src: '/hotel/dining-hall.jpg', alt: 'Dining Area', category: 'Dining' },
    { src: '/hotel/restro-bar.jpg', alt: 'Restro Bar', category: 'Dining' },
    { src: '/hotel/conference-hall.jpg', alt: 'Conference Hall', category: 'Facilities' },

    // Nature & Recreation
    { src: '/hotel/forest-pathway.jpg', alt: 'Forest Pathway', category: 'Nature' },
    { src: '/hotel/meditation-spot.jpg', alt: 'Meditation Spot', category: 'Nature' },
];

export default async function GalleryPage() {
    const hotelData = await getHotelData();

    const hotelName = hotelData?.hotel?.name?.visible ? hotelData.hotel.name.value : 'Hotel Rumtek Dzong';
    const whatsapp = hotelData?.hotel?.whatsapp?.visible ? hotelData.hotel.whatsapp.value : null;

    // Get unique categories
    const categories = ['All', ...Array.from(new Set(galleryImages.map(img => img.category)))];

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
                            <Camera className="w-4 h-4 inline mr-2" />
                            Photo Gallery
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
                            Explore <span className="text-amber-600">{hotelName}</span>
                        </h1>
                        <p className="text-xl text-gray-600 leading-relaxed">
                            Take a visual journey through our hotel, from stunning mountain views and comfortable rooms
                            to our garden restaurant and peaceful forest pathways.
                        </p>
                    </div>
                </div>
            </section>

            {/* Gallery Grid */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Category Labels */}
                    <div className="flex flex-wrap justify-center gap-3 mb-12">
                        {categories.map((category) => (
                            <span
                                key={category}
                                className="px-4 py-2 bg-amber-50 text-amber-700 rounded-full text-sm font-medium hover:bg-amber-100 transition-colors cursor-default"
                            >
                                {category}
                            </span>
                        ))}
                    </div>

                    {/* Masonry-style Gallery */}
                    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
                        {galleryImages.map((image, index) => (
                            <div
                                key={index}
                                className="break-inside-avoid group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
                            >
                                <Image
                                    src={image.src}
                                    alt={image.alt}
                                    width={600}
                                    height={400}
                                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                        <span className="px-2 py-1 bg-amber-600 rounded text-xs font-medium mb-2 inline-block">
                                            {image.category}
                                        </span>
                                        <h3 className="font-semibold">{image.alt}</h3>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Views Section */}
            <section className="py-20 bg-gradient-to-b from-amber-50/50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                            Scenic Beauty
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                            Breathtaking <span className="text-amber-600">Mountain Views</span>
                        </h2>
                        <p className="text-lg text-gray-600 mt-4 max-w-2xl mx-auto">
                            Wake up to the majestic Himalayan peaks and the beautiful Gangtok cityscape every morning.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-8">
                        <div className="aspect-video rounded-3xl overflow-hidden shadow-2xl">
                            <Image
                                src="/hotel/mountain-view.jpg"
                                alt="Himalayan Mountain Views"
                                width={800}
                                height={450}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="aspect-square rounded-2xl overflow-hidden shadow-lg">
                                <Image
                                    src="/hotel/balcony-view.jpg"
                                    alt="Balcony View"
                                    width={400}
                                    height={400}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="aspect-square rounded-2xl overflow-hidden shadow-lg">
                                <Image
                                    src="/hotel/town-view.jpg"
                                    alt="Town View"
                                    width={400}
                                    height={400}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="aspect-square rounded-2xl overflow-hidden shadow-lg col-span-2">
                                <Image
                                    src="/hotel/hero.jpg"
                                    alt="Sunset at Rumtek Dzong"
                                    width={800}
                                    height={400}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-amber-600 to-amber-800 relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-10">
                    <div className="absolute top-0 left-0 w-full h-full" style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    }} />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center text-white">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                            Like What You See?
                        </h2>
                        <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
                            Experience the beauty of {hotelName} in person. Book your stay and create lasting memories.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                href="/booking"
                                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-amber-700 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300 hover:-translate-y-1 shadow-lg"
                            >
                                <Calendar className="w-5 h-5" />
                                Book Your Stay
                            </Link>
                            {whatsapp && (
                                <a
                                    href={`https://wa.me/${whatsapp}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-white text-white rounded-full font-semibold text-lg hover:bg-white hover:text-amber-700 transition-all duration-300 hover:-translate-y-1"
                                >
                                    <Phone className="w-5 h-5" />
                                    Contact Us
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
