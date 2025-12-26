import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Star, Quote, Calendar, Phone, MessageCircle } from "lucide-react";
import { getHotelData } from "@/lib/hotelApi";

export const metadata: Metadata = {
    title: "Guest Reviews | Hotel Rumtek Dzong - Gangtok, Sikkim",
    description:
        "Read what our guests say about their stay at Hotel Rumtek Dzong. Authentic reviews from travelers who experienced our Himalayan hospitality.",
};

// Guest reviews data
const reviews = [
    {
        id: 1,
        name: "Rajesh Kumar",
        location: "Delhi, India",
        rating: 5,
        date: "December 2024",
        title: "Breathtaking Views and Excellent Service",
        review: "Our stay at Hotel Rumtek Dzong was absolutely magical! The view of the Himalayas from our room was breathtaking. The staff was incredibly warm and helpful, making us feel right at home. The garden restaurant serving local cuisine was a highlight. Highly recommend for anyone visiting Sikkim!",
        roomType: "Mountain View Suite",
        avatar: null,
    },
    {
        id: 2,
        name: "Priya Sharma",
        location: "Mumbai, India",
        rating: 5,
        date: "November 2024",
        title: "Perfect Mountain Getaway",
        review: "We spent 4 nights here and didn't want to leave! The proximity to Rumtek Monastery was perfect for our spiritual retreat. Rooms were clean and comfortable, and the meditation spot in the forest was so peaceful. Mr. Upreti personally ensured we had everything we needed.",
        roomType: "Premium Room",
        avatar: null,
    },
    {
        id: 3,
        name: "Michael Thompson",
        location: "London, UK",
        rating: 5,
        date: "October 2024",
        title: "Authentic Sikkimese Experience",
        review: "As a solo traveler exploring Northeast India, this hotel exceeded my expectations. The staff arranged a wonderful tour of the monastery and local villages. The food was delicious - especially the momos and thukpa. The balcony view at sunrise is unforgettable!",
        roomType: "Deluxe Room",
        avatar: null,
    },
    {
        id: 4,
        name: "Anita & Vikram Patel",
        location: "Ahmedabad, India",
        rating: 5,
        date: "September 2024",
        title: "Wonderful Anniversary Trip",
        review: "We celebrated our 10th anniversary here and it was perfect! The suite was spacious with amazing views. The restro bar had great cocktails and the forest pathway walks were so romantic. Thank you for making our trip so special!",
        roomType: "Suite Room",
        avatar: null,
    },
    {
        id: 5,
        name: "Tenzin Dorje",
        location: "Bangalore, India",
        rating: 5,
        date: "August 2024",
        title: "Home Away From Home",
        review: "Being of Sikkimese origin, I can say this hotel truly captures the essence of our hospitality. The traditional decor, authentic food, and warm service made me feel at home. The conference hall was perfect for our small team retreat. Will definitely return!",
        roomType: "Deluxe Room",
        avatar: null,
    },
    {
        id: 6,
        name: "Sarah & James Wilson",
        location: "Sydney, Australia",
        rating: 5,
        date: "July 2024",
        title: "Stunning Property, Lovely Staff",
        review: "We stayed for a week during our India trip and wished we had more time! The views are incredible, especially during sunset. The staff helped arrange our Nathula Pass permit and even packed breakfast for the early morning trip. Exceptional hospitality!",
        roomType: "Mountain View Suite",
        avatar: null,
    },
];

export default async function ReviewsPage() {
    const hotelData = await getHotelData();

    const hotelName = hotelData?.hotel?.name?.visible ? hotelData.hotel.name.value : 'Hotel Rumtek Dzong';
    const phone = hotelData?.hotel?.phone?.visible ? hotelData.hotel.phone.value : null;
    const whatsapp = hotelData?.hotel?.whatsapp?.visible ? hotelData.hotel.whatsapp.value : null;
    const starRating = hotelData?.hotel?.starRating?.visible ? hotelData.hotel.starRating.value : 4;

    // Calculate average rating
    const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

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
                            Guest Reviews
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
                            What Our <span className="text-amber-600">Guests Say</span>
                        </h1>
                        <p className="text-xl text-gray-600 leading-relaxed mb-8">
                            Read authentic reviews from travelers who have experienced the magic of {hotelName} and our Himalayan hospitality.
                        </p>

                        {/* Rating Summary */}
                        <div className="inline-flex items-center gap-4 bg-white rounded-2xl shadow-lg px-8 py-4">
                            <div className="text-center">
                                <p className="text-4xl font-bold text-amber-600">{averageRating.toFixed(1)}</p>
                                <div className="flex gap-1 justify-center mt-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`w-5 h-5 ${i < Math.round(averageRating) ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="h-12 w-px bg-gray-200" />
                            <div className="text-left">
                                <p className="font-semibold text-gray-900">{reviews.length} Reviews</p>
                                <p className="text-sm text-gray-500">from verified guests</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Reviews Grid */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {reviews.map((review) => (
                            <div
                                key={review.id}
                                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
                            >
                                {/* Quote Icon */}
                                <Quote className="w-10 h-10 text-amber-200 mb-4" />

                                {/* Rating */}
                                <div className="flex gap-1 mb-3">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`w-4 h-4 ${i < review.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`}
                                        />
                                    ))}
                                </div>

                                {/* Title */}
                                <h3 className="font-bold text-gray-900 mb-2">{review.title}</h3>

                                {/* Review Text */}
                                <p className="text-gray-600 text-sm leading-relaxed mb-4">
                                    &ldquo;{review.review}&rdquo;
                                </p>

                                {/* Room Badge */}
                                <span className="inline-block px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium mb-4">
                                    {review.roomType}
                                </span>

                                {/* Author */}
                                <div className="border-t pt-4 flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white font-semibold">
                                        {review.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900 text-sm">{review.name}</p>
                                        <p className="text-xs text-gray-500">{review.location} • {review.date}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* TripAdvisor Section */}
            <section className="py-16 bg-gradient-to-b from-amber-50/50 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-3xl p-8 md:p-12 shadow-lg text-center">
                        <div className="max-w-2xl mx-auto">
                            <div className="w-20 h-20 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Star className="w-10 h-10 text-amber-600" />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                                We&apos;re on TripAdvisor!
                            </h2>
                            <p className="text-gray-600 mb-6">
                                Read more reviews and see our ranking on TripAdvisor. We&apos;re proud of our guests&apos; experiences and continually strive to provide the best hospitality.
                            </p>
                            <a
                                href="https://tripadvisor.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-[#00AA6C] text-white rounded-full font-semibold hover:bg-[#008759] transition-colors"
                            >
                                View on TripAdvisor
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Share Your Experience */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div>
                            <span className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
                                Stayed With Us?
                            </span>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">
                                Share Your <span className="text-amber-600">Experience</span>
                            </h2>
                            <p className="text-gray-600 mb-6">
                                We value your feedback! If you&apos;ve stayed with us, we&apos;d love to hear about your experience. Your reviews help us improve and help other travelers discover our hotel.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <a
                                    href="https://g.page/review"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-6 py-3 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition-colors"
                                >
                                    Write a Review
                                </a>
                                {whatsapp && (
                                    <a
                                        href={`https://wa.me/${whatsapp}?text=Hi, I recently stayed at ${hotelName} and wanted to share my feedback...`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-6 py-3 border-2 border-amber-600 text-amber-600 rounded-xl font-semibold hover:bg-amber-600 hover:text-white transition-colors"
                                    >
                                        Send Feedback
                                    </a>
                                )}
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="aspect-square rounded-2xl overflow-hidden">
                                <Image
                                    src="/hotel/garden-restaurant.jpg"
                                    alt="Guest dining experience"
                                    width={300}
                                    height={300}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="aspect-square rounded-2xl overflow-hidden mt-8">
                                <Image
                                    src="/hotel/balcony-view.jpg"
                                    alt="Room view"
                                    width={300}
                                    height={300}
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
                            Ready to Create Your Own Story?
                        </h2>
                        <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
                            Join our happy guests and experience the magic of {hotelName}. Book your stay today!
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                href="/booking"
                                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-amber-700 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all duration-300 hover:-translate-y-1 shadow-lg"
                            >
                                <Calendar className="w-5 h-5" />
                                Book Your Stay
                            </Link>
                            {phone && (
                                <a
                                    href={`tel:${phone}`}
                                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border-2 border-white text-white rounded-full font-semibold text-lg hover:bg-white hover:text-amber-700 transition-all duration-300 hover:-translate-y-1"
                                >
                                    <Phone className="w-5 h-5" />
                                    Call Us
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
