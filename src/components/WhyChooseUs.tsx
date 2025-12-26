"use client";

import { MapPin, BedDouble, Clock, Wifi, UtensilsCrossed, Sparkles } from "lucide-react";
import { useHotelDataSafe } from "@/components/HotelContext";

const iconMap: { [key: string]: React.ComponentType<{ className?: string }> } = {
    MapPin,
    Bed: BedDouble,
    Clock,
    Wifi,
    UtensilsCrossed,
    Sparkles,
};

export default function WhyChooseUs() {
    // Get hotel data from context
    const hotelContext = useHotelDataSafe();
    const data = hotelContext?.data;

    // Get visible why choose us items
    const whyChooseUsItems = hotelContext?.getVisibleWhyChooseUs() ?? [];

    // Get intro content with visibility
    const introContent = data?.intro?.content?.visible ? data.intro.content.value : '';

    return (
        <section className="py-20 bg-white relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                        Why Choose Us
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                        Why Stay <span className="text-amber-600">With Us</span>
                    </h2>
                    {introContent && (
                        <p className="text-lg text-gray-600">
                            {introContent}
                        </p>
                    )}
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {whyChooseUsItems.map((item, index) => {
                        const IconComponent = iconMap[item.icon] || MapPin;
                        return (
                            <div
                                key={index}
                                className="group relative bg-white rounded-2xl p-8 border border-gray-100 hover:border-amber-500/30 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2"
                            >
                                {/* Icon */}
                                <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl flex items-center justify-center mb-6 group-hover:from-amber-500 group-hover:to-amber-700 transition-all duration-300">
                                    <IconComponent className="w-8 h-8 text-amber-600 group-hover:text-white transition-colors duration-300" />
                                </div>

                                {/* Content */}
                                <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-amber-600 transition-colors">
                                    {item.title}
                                </h3>
                                <p className="text-gray-600 leading-relaxed">
                                    {item.description}
                                </p>

                                {/* Decorative Line */}
                                <div className="absolute bottom-0 left-8 right-8 h-1 bg-gradient-to-r from-amber-500 to-amber-700 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
