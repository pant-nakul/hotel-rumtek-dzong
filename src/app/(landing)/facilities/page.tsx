import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
    UtensilsCrossed, Wine, Users, TreePine, Sparkles, Mountain,
    Wifi, Plane, MapPin, Shirt, Clock, Car, Calendar, Phone,
    Coffee, ConciergeBell, Dumbbell, Waves
} from "lucide-react";
import { getHotelData, IAmenityItem } from "@/lib/hotelApi";

export const metadata: Metadata = {
    title: "Facilities & Amenities | Hotel Rumtek Dzong - Gangtok, Sikkim",
    description:
        "Explore the premium facilities at Hotel Rumtek Dzong - Garden Restaurant, Restro Bar, Conference Hall, Private Forest Pathways, and more. Your comfort is our priority.",
};

// Icon mapping for amenities
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    UtensilsCrossed,
    Wine,
    Users,
    TreePine,
    Sparkles,
    Mountain,
    Wifi,
    Plane,
    MapPin,
    Shirt,
    Clock,
    Car,
    Coffee,
    ConciergeBell,
    Dumbbell,
    Waves,
};

function getAmenityIcon(iconName: string): React.ComponentType<{ className?: string }> {
    return iconMap[iconName] || Sparkles;
}

export default async function FacilitiesPage() {
    const hotelData = await getHotelData();

    const hotelName = hotelData?.hotel?.name?.visible ? hotelData.hotel.name.value : 'Hotel Rumtek Dzong';
    const description = hotelData?.hotel?.description?.visible ? hotelData.hotel.description.value : null;
    const phone = hotelData?.hotel?.phone?.visible ? hotelData.hotel.phone.value : null;
    const whatsapp = hotelData?.hotel?.whatsapp?.visible ? hotelData.hotel.whatsapp.value : null;

    // Get visible amenities only, grouped by category
    const amenities = hotelData?.amenities?.filter(a => a.visible) ?? [];

    // Group amenities by category
    const groupedAmenities = amenities.reduce((acc, amenity) => {
        const category = amenity.category || 'General';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(amenity);
        return acc;
    }, {} as Record<string, IAmenityItem[]>);

    // Define category order and descriptions
    const categoryInfo: Record<string, { title: string; description: string }> = {
        Dining: {
            title: "Dining & Cuisine",
            description: "Savor authentic Sikkimese, Tibetan, and Indian cuisine with stunning mountain views"
        },
        Recreation: {
            title: "Recreation & Wellness",
            description: "Find peace and rejuvenation in our serene mountain setting"
        },
        Business: {
            title: "Business Facilities",
            description: "Modern facilities for your corporate needs"
        },
        Services: {
            title: "Hotel Services",
            description: "Dedicated services to make your stay comfortable and memorable"
        },
        General: {
            title: "General Amenities",
            description: "Essential comforts for a pleasant stay"
        },
    };

    const categoryOrder = ['Dining', 'Recreation', 'Business', 'Services', 'General'];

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
                            Our Facilities
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
                            Premium <span className="text-amber-600">Amenities & Services</span>
                        </h1>
                        <p className="text-xl text-gray-600 leading-relaxed">
                            {description || `Experience world-class facilities at ${hotelName}. From our garden restaurant with panoramic views to peaceful forest pathways, every amenity is designed for your comfort.`}
                        </p>
                    </div>
                </div>
            </section>

            {/* Featured Facilities */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Garden Restaurant */}
                        <div className="group relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500">
                            <div className="aspect-[4/3] relative">
                                <Image
                                    src="/hotel/garden-restaurant.jpg"
                                    alt="Garden Restaurant"
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center">
                                            <UtensilsCrossed className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-2xl font-bold">Garden Restaurant</h3>
                                    </div>
                                    <p className="text-white/90">
                                        Open-air dining with panoramic mountain views. Serving authentic Sikkimese, Tibetan, and Indian cuisine prepared with fresh local ingredients.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Restro Bar */}
                        <div className="group relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500">
                            <div className="aspect-[4/3] relative">
                                <Image
                                    src="/hotel/restro-bar.jpg"
                                    alt="Restro Bar"
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center">
                                            <Wine className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-2xl font-bold">Restro Bar</h3>
                                    </div>
                                    <p className="text-white/90">
                                        Cozy bar serving local drinks, cocktails, and light snacks with a stunning view of the valley.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Forest Pathways */}
                        <div className="group relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500">
                            <div className="aspect-[4/3] relative">
                                <Image
                                    src="/hotel/forest-pathway.jpg"
                                    alt="Private Forest Pathways"
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center">
                                            <TreePine className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-2xl font-bold">Private Forest Pathways</h3>
                                    </div>
                                    <p className="text-white/90">
                                        Explore scenic walking trails through our private forest area. Perfect for morning walks and nature photography.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Conference Hall */}
                        <div className="group relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500">
                            <div className="aspect-[4/3] relative">
                                <Image
                                    src="/hotel/conference-hall.jpg"
                                    alt="Conference Hall"
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center">
                                            <Users className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-2xl font-bold">Conference Hall</h3>
                                    </div>
                                    <p className="text-white/90">
                                        Fully equipped meeting facility for corporate events, seminars, and conferences with modern AV equipment.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* All Amenities by Category */}
            {categoryOrder.map((category, catIndex) => {
                const categoryAmenities = groupedAmenities[category];
                if (!categoryAmenities || categoryAmenities.length === 0) return null;

                const info = categoryInfo[category] || { title: category, description: '' };
                const isEven = catIndex % 2 === 0;

                return (
                    <section
                        key={category}
                        className={`py-20 ${isEven ? 'bg-gradient-to-b from-amber-50/50 to-white' : 'bg-white'}`}
                    >
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="text-center mb-12">
                                <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                                    {category}
                                </span>
                                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                                    {info.title}
                                </h2>
                                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                    {info.description}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {categoryAmenities.map((amenity, index) => {
                                    const Icon = getAmenityIcon(amenity.icon);
                                    return (
                                        <div
                                            key={index}
                                            className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-amber-200 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2"
                                        >
                                            <div className="w-14 h-14 bg-gradient-to-br from-amber-100 to-amber-200 rounded-2xl flex items-center justify-center mb-4 group-hover:from-amber-500 group-hover:to-amber-700 transition-all duration-300">
                                                <Icon className="w-7 h-7 text-amber-600 group-hover:text-white transition-colors duration-300" />
                                            </div>
                                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                                {amenity.name}
                                            </h3>
                                            <p className="text-gray-600">
                                                {amenity.description}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                );
            })}

            {/* Special Features */}
            <section className="py-20 bg-gray-900 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <span className="inline-block px-4 py-1 bg-amber-600 text-white rounded-full text-sm font-medium mb-4">
                            What Sets Us Apart
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            The <span className="text-amber-500">Rumtek Dzong</span> Experience
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            {
                                icon: <Mountain className="w-8 h-8" />,
                                title: "Himalayan Views",
                                description: "180° panoramic views of Gangtok and the majestic peaks"
                            },
                            {
                                icon: <Sparkles className="w-8 h-8" />,
                                title: "Meditation Spot",
                                description: "Peaceful meditation shack for spiritual reflection"
                            },
                            {
                                icon: <MapPin className="w-8 h-8" />,
                                title: "Near Rumtek Monastery",
                                description: "Just 5 minutes from the famous Buddhist center"
                            },
                            {
                                icon: <Car className="w-8 h-8" />,
                                title: "Free Parking",
                                description: "Complimentary parking for all hotel guests"
                            }
                        ].map((feature, index) => (
                            <div
                                key={index}
                                className="text-center p-6"
                            >
                                <div className="w-16 h-16 bg-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                                <p className="text-gray-400">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Gallery Preview */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                            Gallery
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                            Glimpse of Our <span className="text-amber-600">Property</span>
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { src: '/hotel/exterior.jpg', alt: 'Hotel Exterior' },
                            { src: '/hotel/balcony-view.jpg', alt: 'Balcony View' },
                            { src: '/hotel/lobby.jpg', alt: 'Hotel Lobby' },
                            { src: '/hotel/meditation-spot.jpg', alt: 'Meditation Spot' },
                        ].map((image, index) => (
                            <div key={index} className="aspect-square rounded-2xl overflow-hidden group">
                                <Image
                                    src={image.src}
                                    alt={image.alt}
                                    width={400}
                                    height={400}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="text-center mt-8">
                        <Link
                            href="/gallery"
                            className="inline-flex items-center gap-2 px-8 py-4 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-700 transition-all duration-300 hover:-translate-y-1 shadow-lg"
                        >
                            View Full Gallery
                        </Link>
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
                            Experience Our Hospitality
                        </h2>
                        <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
                            Book your stay at {hotelName} and enjoy all our premium facilities and warm Sikkimese hospitality.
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
