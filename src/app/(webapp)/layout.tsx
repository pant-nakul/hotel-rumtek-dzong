import type { Metadata } from "next";
import { AuthProvider } from "@/components/webapp/AuthContext";
import { Toaster } from "sonner";

export const metadata: Metadata = {
    title: "Login | Hotel Rumtek Dzong",
    description: "Sign in to your Hotel Rumtek Dzong account",
};

export default function WebAppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthProvider>
            {children}
            <Toaster position="top-right" richColors />
        </AuthProvider>
    );
}
