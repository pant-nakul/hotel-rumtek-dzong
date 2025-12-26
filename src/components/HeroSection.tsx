"use client";

import Link from "next/link";
import { Phone, MessageCircle, Calendar, Star, Wifi, Clock } from "lucide-react";
import { useHotelDataSafe } from "@/components/HotelContext";

function HeroContent() {
    // Get hotel data from context
    const hotelContext = useHotelDataSafe();
    const data = hotelContext?.data;

    // Helper to get visible value
    const getVisible = <T,>(field: { value: T; visible: boolean } | undefined, fallback: T): T => {
        if (!field || !field.visible) return fallback;
        return field.value;
    };

    // Manager info with visibility
    const managerName = getVisible(data?.manager?.name, 'Mr. Sanjay Upreti');
    const managerFirstName = getVisible(data?.manager?.firstName, 'S');
    const managerDesignation = getVisible(data?.manager?.designation, 'Owner & General Manager');

    // Hero content with visibility
    const heroHeadline = getVisible(data?.hero?.headline, 'Your Mountain Retreat Awaits');
    const heroSubheadline = getVisible(data?.hero?.subheadline, 'Experience the magic of Sikkim at Hotel Rumtek Dzong. Where stunning Himalayan views meet warm hospitality.');
    const heroCTAPrimary = getVisible(data?.hero?.ctaPrimary, 'Book Now');
    const heroCTASecondary = getVisible(data?.hero?.ctaSecondary, 'WhatsApp Us');
    const heroImage = getVisible(data?.hero?.backgroundImage, '/hotel/hero.jpg');

    // Hotel star rating
    const starRating = getVisible(data?.hotel?.starRating, 4);

    // Hotel WhatsApp number
    const whatsappNumber = data?.hotel?.whatsapp?.visible ? data.hotel.whatsapp.value : null;

    return (
        <section className="relative min-h-[calc(100vh-5rem)] flex items-center overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0">
                <img
                    src={heroImage}
                    alt="Hotel exterior"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 relative z-10">
                <div className="max-w-2xl">
                    {/* Star Rating Badge */}
                    <div className="inline-flex items-center gap-1 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full mb-6">
                        {[...Array(starRating)].map((_, i) => (
                            <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />
                        ))}
                    </div>

                    {/* Main Headline */}
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                        {heroHeadline.split(" ").map((word, i) => (
                            <span
                                key={i}
                                className={
                                    word === "Perfect" || word === "Awaits"
                                        ? "text-amber-400"
                                        : ""
                                }
                            >
                                {word}{" "}
                            </span>
                        ))}
                    </h1>

                    {/* Subheadline */}
                    <p className="text-lg sm:text-xl text-white/90 max-w-xl mb-8">
                        {heroSubheadline}
                    </p>

                    {/* Manager Info */}
                    <div className="flex items-center gap-4 mb-8">
                        <div className="flex items-center gap-3 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                {managerFirstName[0] || 'R'}
                            </div>
                            <div className="text-left">
                                <p className="font-semibold text-white">{managerName}</p>
                                <p className="text-sm text-white/70">{managerDesignation}</p>
                            </div>
                        </div>
                    </div>

                    {/* CTAs */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        <Link
                            href="/booking"
                            className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-700 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg shadow-amber-700/25 hover:shadow-xl hover:shadow-amber-700/30 transition-all duration-300 hover:-translate-y-1"
                        >
                            <Calendar className="w-5 h-5" />
                            {heroCTAPrimary}
                        </Link>
                        {whatsappNumber && (
                            <a
                                href={`https://wa.me/${whatsappNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-amber-700 transition-all duration-300 hover:-translate-y-1"
                            >
                                <MessageCircle className="w-5 h-5" />
                                {heroCTASecondary}
                            </a>
                        )}
                    </div>

                    {/* Trust Indicators */}
                    <div className="flex flex-wrap gap-6 pt-4">
                        <div className="flex items-center gap-2 text-white/80">
                            <Wifi className="w-5 h-5 text-amber-400" />
                            <span className="text-sm">Free WiFi</span>
                        </div>
                        <div className="flex items-center gap-2 text-white/80">
                            <Clock className="w-5 h-5 text-amber-400" />
                            <span className="text-sm">24/7 Service</span>
                        </div>
                        <div className="flex items-center gap-2 text-white/80">
                            <Phone className="w-5 h-5 text-amber-400" />
                            <span className="text-sm">Concierge</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating Stats Cards */}
            <div className="hidden lg:block absolute bottom-8 right-8 space-y-4">
                <div className="bg-white rounded-2xl shadow-xl p-4 animate-float">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div>
                            <p className="font-semibold text-gray-900">2000+</p>
                            <p className="text-sm text-gray-500">Happy Guests</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-4 animate-float delay-500">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                            <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-900">4.8 ★</p>
                            <p className="text-sm text-gray-500">Guest Rating</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default function HeroSection() {
    return <HeroContent />;
}
