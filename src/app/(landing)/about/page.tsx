import { Metadata } from "next";
import Image from "next/image";
import { Award, Briefcase, GraduationCap, Heart, Mountain, Star, Users } from "lucide-react";
import { getHotelData } from "@/lib/hotelApi";

export const metadata: Metadata = {
    title: "About Hotel Rumtek Dzong | Gangtok, Sikkim",
    description:
        "Meet Mr. Sanjay Upreti, Owner & General Manager of Hotel Rumtek Dzong. 15+ years of hospitality experience with Masters in Hotel Management, Finance and Administration.",
};

export default async function AboutPage() {
    // Fetch hotel data server-side
    const hotelData = await getHotelData();
    const manager = hotelData?.manager;
    const hotel = hotelData?.hotel;

    // Helper to get visible value with fallback
    const getVisible = <T,>(field: { value: T; visible: boolean } | undefined, fallback: T): T => {
        if (!field || !field.visible) return fallback;
        return field.value;
    };

    // Manager/Owner info with visibility checks
    const ownerName = getVisible(manager?.name, 'Mr. Sanjay Upreti');
    const ownerFirstName = getVisible(manager?.firstName, 'Sanjay');
    const ownerDesignation = getVisible(manager?.designation, 'Owner & General Manager');
    const ownerExperience = getVisible(manager?.experience, '15+ years in Hospitality');
    const ownerBio = getVisible(manager?.bio, '');
    const ownerApproach = getVisible(manager?.approach, '');
    const ownerPhilosophy = getVisible(manager?.philosophy, '');
    const ownerExpertise = manager?.expertise?.visible ? manager.expertise.value : [];
    const ownerImageUrl = getVisible(manager?.imageUrl, '/hotel/owner-sanjay-upreti.jpg');

    // Hotel info
    const hotelName = getVisible(hotel?.name, 'Hotel Rumtek Dzong');
    const hotelDescription = getVisible(hotel?.description, '');
    const starRating = getVisible(hotel?.starRating, 4);

    return (
        <>
            {/* Hero Section */}
            <section className="py-20 bg-gradient-to-b from-amber-50/50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Image */}
                        <div className="relative">
                            <div className="aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-amber-500 to-amber-700 relative">
                                {/* Owner Image */}
                                <Image
                                    src={ownerImageUrl || '/hotel/owner-sanjay-upreti.jpg'}
                                    alt={ownerName}
                                    fill
                                    className="object-cover object-top"
                                    priority
                                />
                            </div>
                            {/* Floating Badge */}
                            <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl shadow-xl p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                                        <Award className="w-6 h-6 text-amber-600" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{ownerExperience}</p>
                                        <div className="flex gap-0.5">
                                            {[...Array(starRating)].map((_, i) => (
                                                <Star key={i} className="w-3 h-3 text-amber-500 fill-amber-500" />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="space-y-6">
                            <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium">
                                Meet Our Owner
                            </span>
                            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900">
                                {ownerName}
                            </h1>
                            <div className="flex flex-wrap gap-3">
                                <span className="px-4 py-2 bg-gray-100 rounded-full text-sm font-medium text-gray-700">
                                    Masters in Hotel Management
                                </span>
                                <span className="px-4 py-2 bg-amber-100 text-amber-700 rounded-full text-sm font-medium">
                                    {ownerDesignation}
                                </span>
                            </div>
                            {ownerBio && (
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    {ownerBio}
                                </p>
                            )}
                            {ownerApproach && (
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    {ownerApproach}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Philosophy Section */}
            {ownerPhilosophy && (
                <section className="py-20 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="max-w-4xl mx-auto text-center">
                            <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full flex items-center justify-center mx-auto mb-8">
                                <Heart className="w-10 h-10 text-white" />
                            </div>
                            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                                Our Philosophy
                            </h2>
                            <blockquote className="text-2xl text-gray-700 italic leading-relaxed">
                                &ldquo;{ownerPhilosophy}&rdquo;
                            </blockquote>
                            <p className="mt-6 text-amber-600 font-semibold">
                                — {ownerName}
                            </p>
                        </div>
                    </div>
                </section>
            )}

            {/* About the Hotel */}
            <section className="py-20 bg-gradient-to-b from-white to-amber-50/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium">
                                About The Hotel
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                                Welcome to {hotelName}
                            </h2>
                            {hotelDescription && (
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    {hotelDescription}
                                </p>
                            )}
                            <p className="text-lg text-gray-600 leading-relaxed">
                                Perched on the serene hills overlooking Gangtok, our hotel offers a perfect blend of comfort and cultural immersion.
                                With private forest pathways, a garden restaurant with stunning views, and rooms designed for complete relaxation,
                                we are your ideal home base for exploring the magic of Sikkim.
                            </p>
                            <div className="flex flex-wrap gap-4 pt-4">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Mountain className="w-5 h-5 text-amber-600" />
                                    <span>Mountain Views</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Users className="w-5 h-5 text-amber-600" />
                                    <span>Family Friendly</span>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="aspect-square rounded-2xl overflow-hidden">
                                <Image
                                    src="/hotel/exterior.jpg"
                                    alt="Hotel Exterior"
                                    width={400}
                                    height={400}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="aspect-square rounded-2xl overflow-hidden mt-8">
                                <Image
                                    src="/hotel/lobby.jpg"
                                    alt="Hotel Lobby"
                                    width={400}
                                    height={400}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="aspect-square rounded-2xl overflow-hidden">
                                <Image
                                    src="/hotel/garden-restaurant.jpg"
                                    alt="Garden Restaurant"
                                    width={400}
                                    height={400}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="aspect-square rounded-2xl overflow-hidden mt-8">
                                <Image
                                    src="/hotel/balcony-view.jpg"
                                    alt="Balcony View"
                                    width={400}
                                    height={400}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Expertise */}
            {ownerExpertise.length > 0 && (
                <section className="py-20 bg-amber-50/50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                                Expertise
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                                Areas of Excellence
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {ownerExpertise.map((expertise, index) => {
                                const icons = [GraduationCap, Briefcase, Users, Award];
                                const Icon = icons[index % icons.length];
                                return (
                                    <div
                                        key={index}
                                        className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center"
                                    >
                                        <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                            <Icon className="w-8 h-8 text-white" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900">{expertise}</h3>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Credentials */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                            Qualifications & Experience
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                        <div className="bg-amber-50 rounded-2xl p-8 shadow-sm text-center">
                            <GraduationCap className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Education</h3>
                            <p className="text-gray-600">Masters in Hotel Management, Finance & Administration</p>
                        </div>
                        <div className="bg-amber-50 rounded-2xl p-8 shadow-sm text-center">
                            <Briefcase className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Experience</h3>
                            <p className="text-gray-600">{ownerExperience}</p>
                        </div>
                        <div className="bg-amber-50 rounded-2xl p-8 shadow-sm text-center">
                            <Award className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Role</h3>
                            <p className="text-gray-600">{ownerDesignation}</p>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
