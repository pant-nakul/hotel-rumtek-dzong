import HeroSection from "@/components/HeroSection";
import RoomsGrid from "@/components/RoomsGrid";
import WhyChooseUs from "@/components/WhyChooseUs";
import TestimonialsCarousel from "@/components/TestimonialsCarousel";
import Link from "next/link";
import { Calendar, MapPin, Phone, Clock } from "lucide-react";
import { getHotelData } from "@/lib/hotelApi";

export default async function Home() {
  // Fetch hotel data server-side
  const hotelData = await getHotelData();

  // Get visible values for CTA section
  const mapUrl = hotelData?.hotel?.mapUrl?.visible ? hotelData.hotel.mapUrl.value : null;
  const phone = hotelData?.hotel?.phone?.visible ? hotelData.hotel.phone.value : null;
  const address = hotelData?.hotel?.address?.visible ? hotelData.hotel.address.value : null;
  const timings = hotelData?.hotel?.timings?.visible ? hotelData.hotel.timings.value : null;

  return (
    <>
      {/* Hero Section */}
      <HeroSection />

      {/* Rooms Showcase */}
      <RoomsGrid />

      {/* Why Choose Us */}
      <WhyChooseUs />

      {/* Testimonials */}
      <TestimonialsCarousel />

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
              Book Your Perfect Stay
            </h2>
            <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
              Experience luxury, comfort, and exceptional hospitality. Reserve your room today!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-amber-700 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300 hover:-translate-y-1 shadow-lg"
              >
                <Calendar className="w-5 h-5" />
                Book Now
              </Link>
              {mapUrl && (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-white text-white rounded-full font-semibold text-lg hover:bg-white hover:text-amber-700 transition-all duration-300 hover:-translate-y-1"
                >
                  <MapPin className="w-5 h-5" />
                  Get Directions
                </a>
              )}
            </div>
          </div>

          {/* Quick Info */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {address && (
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center text-white">
                <MapPin className="w-8 h-8 mx-auto mb-3" />
                <p className="font-semibold">{address.city || 'New Delhi'}</p>
                <p className="text-sm text-white/80">{address.line2 || 'City Center'}</p>
              </div>
            )}
            {phone && (
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center text-white">
                <Phone className="w-8 h-8 mx-auto mb-3" />
                <p className="font-semibold">{phone}</p>
                <p className="text-sm text-white/80">Call or WhatsApp</p>
              </div>
            )}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center text-white">
              <Clock className="w-8 h-8 mx-auto mb-3" />
              <p className="font-semibold">Check-in: {timings?.checkIn || '2:00 PM'}</p>
              <p className="text-sm text-white/80">Check-out: {timings?.checkOut || '11:00 AM'}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
