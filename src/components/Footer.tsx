"use client";

import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, MessageCircle, Star } from "lucide-react";
import { useHotelDataSafe } from "@/components/HotelContext";

export default function Footer() {
    // Get hotel data from context
    const hotelContext = useHotelDataSafe();
    const data = hotelContext?.data;

    // Get visible navigation items
    const navigation = hotelContext?.getVisibleNavigation() ?? [];

    // Extract visible values with fallbacks
    const getVisible = <T,>(field: { value: T; visible: boolean } | undefined, fallback: T): T | null => {
        if (!field || !field.visible) return null;
        return field.value;
    };

    // Hotel info
    const hotelDescription = getVisible(data?.hotel?.description, '');
    const hotelFullName = getVisible(data?.hotel?.fullName, 'The Grand Stay Hotel');
    const hotelName = getVisible(data?.hotel?.name, 'Hotel');
    const hotelFullAddress = getVisible(data?.hotel?.fullAddress, '');
    const hotelPhone = getVisible(data?.hotel?.phone, '');
    const hotelEmail = getVisible(data?.hotel?.email, '');
    const hotelTimings = data?.hotel?.timings?.visible ? data.hotel.timings.value : null;
    const starRating = getVisible(data?.hotel?.starRating, 4);

    // Social links
    const socialFacebook = getVisible(data?.social?.facebook, '');
    const socialInstagram = getVisible(data?.social?.instagram, '');
    const socialWhatsapp = getVisible(data?.social?.whatsapp, '');

    return (
        <footer className="bg-gradient-to-b from-gray-900 to-gray-950 pt-16 pb-24 lg:pb-8 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {/* Brand */}
                    <div className="space-y-4">
                        <Link href="/" className="flex items-center gap-3">
                            <Image
                                src="/hotel/logo.png"
                                alt={hotelName || 'Hotel Logo'}
                                width={56}
                                height={56}
                                className="rounded-full"
                            />
                            <div>
                                <span className="text-xl font-bold text-white">{hotelName}</span>
                                <div className="flex gap-0.5">
                                    {[...Array(starRating || 4)].map((_, i) => (
                                        <Star key={i} className="w-3 h-3 text-amber-500 fill-amber-500" />
                                    ))}
                                </div>
                            </div>
                        </Link>
                        {hotelDescription && (
                            <p className="text-gray-400 text-sm leading-relaxed">
                                {hotelDescription}
                            </p>
                        )}
                        {/* Social Icons */}
                        <div className="flex gap-4 pt-2">
                            {socialFacebook && (
                                <a
                                    href={socialFacebook}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-[#1877F2] hover:text-white transition-all duration-300 hover:-translate-y-1"
                                    aria-label="Facebook"
                                >
                                    <Facebook className="w-5 h-5" />
                                </a>
                            )}
                            {socialInstagram && (
                                <a
                                    href={socialInstagram}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-gradient-to-br hover:from-[#833AB4] hover:via-[#FD1D1D] hover:to-[#F77737] hover:text-white transition-all duration-300 hover:-translate-y-1"
                                    aria-label="Instagram"
                                >
                                    <Instagram className="w-5 h-5" />
                                </a>
                            )}
                            {socialWhatsapp && (
                                <a
                                    href={socialWhatsapp}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-[#25D366] hover:text-white transition-all duration-300 hover:-translate-y-1"
                                    aria-label="WhatsApp"
                                >
                                    <MessageCircle className="w-5 h-5" />
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-lg font-semibold text-white mb-4">
                            Quick Links
                        </h4>
                        <ul className="space-y-3">
                            {navigation.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="text-gray-400 hover:text-amber-500 transition-colors text-sm"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-lg font-semibold text-white mb-4">
                            Contact Us
                        </h4>
                        <ul className="space-y-4">
                            {hotelFullAddress && (
                                <li className="flex items-start gap-3">
                                    <MapPin className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                    <span className="text-gray-400 text-sm">
                                        {hotelFullAddress}
                                    </span>
                                </li>
                            )}
                            {hotelPhone && (
                                <li>
                                    <a
                                        href={`tel:${hotelPhone}`}
                                        className="flex items-center gap-3 text-gray-400 hover:text-amber-500 transition-colors"
                                    >
                                        <Phone className="w-5 h-5 text-amber-500" />
                                        <span className="text-sm">{hotelPhone}</span>
                                    </a>
                                </li>
                            )}
                            {hotelEmail && (
                                <li>
                                    <a
                                        href={`mailto:${hotelEmail}`}
                                        className="flex items-center gap-3 text-gray-400 hover:text-amber-500 transition-colors"
                                    >
                                        <Mail className="w-5 h-5 text-amber-500" />
                                        <span className="text-sm">{hotelEmail}</span>
                                    </a>
                                </li>
                            )}
                        </ul>
                    </div>

                    {/* Timings */}
                    <div>
                        <h4 className="text-lg font-semibold text-white mb-4">
                            Hotel Timings
                        </h4>
                        {hotelTimings && (
                            <ul className="space-y-3">
                                <li className="flex items-start gap-3">
                                    <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                    <div className="text-sm">
                                        <p className="text-white font-medium">Check-In</p>
                                        <p className="text-gray-400">{hotelTimings.checkIn || '2:00 PM'}</p>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                    <div className="text-sm">
                                        <p className="text-white font-medium">Check-Out</p>
                                        <p className="text-gray-400">{hotelTimings.checkOut || '11:00 AM'}</p>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                    <div className="text-sm">
                                        <p className="text-white font-medium">Front Desk</p>
                                        <p className="text-gray-400">{hotelTimings.frontDesk || '24 Hours'}</p>
                                    </div>
                                </li>
                            </ul>
                        )}
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 pt-8 border-t border-gray-800">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-gray-500 text-sm">
                            © {new Date().getFullYear()} {hotelFullName || 'The Grand Stay Hotel'}. All rights reserved.
                        </p>
                        <div className="flex gap-6 text-sm text-gray-500">
                            <Link href="/privacy" className="hover:text-amber-500 transition-colors">
                                Privacy Policy
                            </Link>
                            <Link href="/terms" className="hover:text-amber-500 transition-colors">
                                Terms & Conditions
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
