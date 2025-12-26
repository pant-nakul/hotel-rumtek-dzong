
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { HotelProvider } from "@/components/HotelContext";
import { getHotelData } from "@/lib/hotelApi";

export default async function LandingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Fetch hotel data server-side for the entire landing section
    const hotelData = await getHotelData();

    return (
        <HotelProvider initialData={hotelData}>
            <Navbar />
            <main className="min-h-screen">{children}</main>
            <Footer />
        </HotelProvider>
    );
}
