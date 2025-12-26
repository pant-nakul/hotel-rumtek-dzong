import { connectDB } from './db';
import User, { UserRole } from '@/models/User';
import { hashPassword } from './auth';
import siteData from '@/data/siteData.json';

const DEFAULT_DEV_USERS = [
    {
        name: 'Nakul Ashish Pant',
        mobileNumber: '9999693924',
        countryCode: '+91',
        role: UserRole.SUPER_ADMIN,
        password: '9999693924',
        dateOfBirth: new Date('1991-01-21'),
        gender: 'Male',
        address: 'Super Admin of the App',
    },
    {
        name: 'Hotel Admin',
        mobileNumber: '9999999991',
        countryCode: '+91',
        role: UserRole.ADMIN,
        password: 'Abcd1234',
    },
    {
        name: 'Hotel Receptionist',
        mobileNumber: '9999999992',
        countryCode: '+91',
        role: UserRole.FRONT_DESK,
        password: 'Abcd1234',
    },
    {
        name: 'Hotel Guest',
        mobileNumber: '9999999993',
        countryCode: '+91',
        role: UserRole.USER,
        password: 'Abcd1234',
    },
];

const DEFAULT_PROD_USERS = [
    {
        name: 'Nakul Ashish Pant',
        mobileNumber: '9999693924',
        countryCode: '+91',
        role: UserRole.SUPER_ADMIN,
        password: '9999693924',
        dateOfBirth: new Date('1991-01-21'),
        gender: 'Male',
        address: 'Super Admin of the App',
    },
    {
        name: 'Hotel Admin',
        mobileNumber: '9668538235',
        countryCode: '+91',
        role: UserRole.ADMIN,
        password: 'Abcd1234',
    },
    {
        name: 'Front Desk',
        mobileNumber: '9220688266',
        countryCode: '+91',
        role: UserRole.FRONT_DESK,
        password: 'Abcd1234',
    },
    {
        name: 'Guest User',
        mobileNumber: '9999999993',
        countryCode: '+91',
        role: UserRole.USER,
        password: 'Abcd1234',
    },
];


export async function seedDatabase(): Promise<void> {
    try {
        await connectDB();

        // Check if users collection is empty
        const userCount = await User.countDocuments();

        if (userCount === 0) {
            console.log('🌱 Seeding database with default users...');

            // Select users based on environment
            const usersToSeed = process.env.NODE_ENV === 'production'
                ? DEFAULT_PROD_USERS
                : DEFAULT_DEV_USERS;

            for (const userData of usersToSeed) {
                const passwordHash = await hashPassword(userData.password);

                await User.create({
                    name: userData.name,
                    mobileNumber: userData.mobileNumber,
                    countryCode: userData.countryCode,
                    role: userData.role,
                    passwordHash,
                    isActive: true,
                    mustResetPassword: true,
                    dateOfBirth: userData.dateOfBirth,
                    gender: userData.gender,
                    address: userData.address,
                });

                console.log(`✅ Created ${userData.role}: ${userData.mobileNumber}`);
            }

            console.log('🎉 Database seeding complete!');
        } else {
            console.log('📊 Database already has users, skipping seed.');
        }
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        throw error;
    }
}

// Make seed idempotent - safe to run multiple times
export async function ensureSeeded(): Promise<void> {
    await seedDatabase();
    await seedRoomTypes();
    await seedHotel();
}

const DEFAULT_ROOM_TYPES = [
    {
        name: 'Deluxe Room',
        slug: 'deluxe-room',
        description: 'Our Deluxe Room offers comfortable accommodation with modern amenities and serene garden views. Featuring traditional Sikkimese décor with modern comforts, this room is perfect for solo travelers and couples exploring the Himalayas.',
        shortDescription: 'Comfortable room with garden views and modern amenities.',
        capacity: { adults: 2, children: 1, maxOccupancy: 3 },
        size: { value: 280, unit: 'sqft' },
        bedType: 'king',
        numberOfBeds: 1,
        pricing: { basePrice: 3500, currency: 'INR', taxPercent: 18, extraPersonCharge: 500 },
        amenities: ['Heater', 'WiFi', 'TV', 'Hot Water', 'Attached Bathroom', 'Room Service', 'Daily Housekeeping'],
        images: ['/hotel/deluxe-room.jpg'],
        totalRooms: 10,
        availableRooms: 10,
        displayOrder: 1,
    },
    {
        name: 'Premium Room',
        slug: 'premium-room',
        description: 'Experience elevated comfort in our Premium Room with stunning views of Gangtok city. Features a private balcony, spacious layout, and premium amenities for a memorable mountain stay.',
        shortDescription: 'Spacious room with private balcony and city views.',
        capacity: { adults: 2, children: 1, maxOccupancy: 3 },
        size: { value: 350, unit: 'sqft' },
        bedType: 'king',
        numberOfBeds: 1,
        pricing: { basePrice: 5000, currency: 'INR', taxPercent: 18, extraPersonCharge: 750 },
        amenities: ['Heater', 'WiFi', 'Smart TV', 'Hot Water', 'Attached Bathroom', 'Room Service', 'Daily Housekeeping', 'Balcony', 'City View', 'Coffee Maker'],
        images: ['/hotel/premium-room.jpg'],
        totalRooms: 8,
        availableRooms: 8,
        displayOrder: 2,
    },
    {
        name: 'Suite Room',
        slug: 'suite-room',
        description: 'Our Suite Room offers a luxurious experience with a separate living area, elegant furnishings, and panoramic views of the Himalayan foothills. Perfect for families and those seeking extra space and comfort.',
        shortDescription: 'Luxurious suite with separate living area and panoramic views.',
        capacity: { adults: 2, children: 2, maxOccupancy: 4 },
        size: { value: 500, unit: 'sqft' },
        bedType: 'king',
        numberOfBeds: 1,
        pricing: { basePrice: 8000, currency: 'INR', taxPercent: 18, extraPersonCharge: 1000 },
        amenities: ['Heater', 'WiFi', 'Smart TV', 'Hot Water', 'Luxury Bathroom', 'Room Service', 'Daily Housekeeping', 'Balcony', 'Mountain View', 'Coffee Maker', 'Living Area', 'Sofa', 'Bathrobe'],
        images: ['/hotel/suite-room.jpg'],
        totalRooms: 5,
        availableRooms: 5,
        displayOrder: 3,
    },
    {
        name: 'Mountain View Suite',
        slug: 'mountain-view-suite',
        description: 'Our finest accommodation with breathtaking 180-degree views of the Himalayan peaks and Gangtok valley. Features a private dining area, luxurious bedroom, and personalized service for an unforgettable mountain retreat.',
        shortDescription: 'Our finest suite with 180° Himalayan views.',
        capacity: { adults: 2, children: 2, maxOccupancy: 4 },
        size: { value: 700, unit: 'sqft' },
        bedType: 'king',
        numberOfBeds: 1,
        pricing: { basePrice: 12000, currency: 'INR', taxPercent: 18, extraPersonCharge: 1500 },
        amenities: ['Heater', 'WiFi', 'Smart TV', 'Hot Water', 'Luxury Bathroom', 'Room Service', 'Daily Housekeeping', 'Panoramic Balcony', 'Himalayan View', 'Coffee Maker', 'Living Area', 'Dining Area', 'Bathrobe', 'Premium Toiletries'],
        images: ['/hotel/mountain-view.jpg'],
        totalRooms: 2,
        availableRooms: 2,
        displayOrder: 4,
    },
];

async function seedRoomTypes() {
    try {
        await connectDB();
        const RoomType = (await import('@/models/RoomType')).default;
        const count = await RoomType.countDocuments();

        if (count === 0) {
            console.log('🌱 Seeding room types...');

            for (const roomType of DEFAULT_ROOM_TYPES) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                await RoomType.create(roomType as any);
                console.log(`✅ Created Room Type: ${roomType.name}`);
            }
        } else {
            console.log('📊 Room types already exist, skipping seed.');
        }
    } catch (error) {
        console.error('❌ Error seeding room types:', error);
    }
}

// Helper to wrap value with visible flag
function withVisible<T>(value: T): { value: T; visible: boolean } {
    return { value, visible: true };
}

async function seedHotel() {
    try {
        await connectDB();
        const Hotel = (await import('@/models/Hotel')).default;
        const count = await Hotel.countDocuments();

        if (count === 0) {
            console.log('🌱 Seeding hotel data...');

            // Transform siteData.json to match Hotel model structure
            const hotelData = {
                hotel: {
                    name: withVisible(siteData.hotel.name),
                    tagline: withVisible(siteData.hotel.tagline),
                    fullName: withVisible(siteData.hotel.fullName),
                    description: withVisible(siteData.hotel.description),
                    starRating: withVisible(siteData.hotel.starRating),
                    phone: withVisible(siteData.hotel.phone),
                    email: withVisible(siteData.hotel.email),
                    whatsapp: withVisible(siteData.hotel.whatsapp),
                    address: withVisible(siteData.hotel.address),
                    fullAddress: withVisible(siteData.hotel.fullAddress),
                    mapUrl: withVisible(siteData.hotel.mapUrl),
                    mapEmbed: withVisible(siteData.hotel.mapEmbed),
                    timings: withVisible(siteData.hotel.timings),
                    parking: withVisible(siteData.hotel.parking),
                    policies: withVisible(siteData.policies),
                },
                manager: {
                    name: withVisible(siteData.manager.name),
                    firstName: withVisible(siteData.manager.firstName),
                    lastName: withVisible(siteData.manager.lastName),
                    title: withVisible(siteData.manager.title),
                    designation: withVisible(siteData.manager.designation),
                    experience: withVisible(siteData.manager.experience),
                    bio: withVisible(siteData.manager.bio),
                    philosophy: withVisible(siteData.manager.philosophy),
                    expertise: withVisible(siteData.manager.expertise),
                    approach: withVisible(siteData.manager.approach),
                    imageUrl: withVisible((siteData.manager as { imageUrl?: string }).imageUrl || '/hotel/owner-sanjay-upreti.jpg'),
                },
                images: {
                    heroImage: withVisible(siteData.hero.backgroundImage || ''),
                    logo: withVisible(''),
                    gallery: [],
                },
                navigation: siteData.navigation.map(item => ({
                    label: item.label,
                    href: item.href,
                    visible: true,
                })),
                social: {
                    facebook: withVisible(siteData.social.facebook),
                    instagram: withVisible(siteData.social.instagram),
                    twitter: withVisible(siteData.social.twitter || ''),
                    tripadvisor: withVisible(siteData.social.tripadvisor || ''),
                    whatsapp: withVisible(siteData.social.whatsapp),
                },
                hero: {
                    headline: withVisible(siteData.hero.headline),
                    subheadline: withVisible(siteData.hero.subheadline),
                    ctaPrimary: withVisible(siteData.hero.ctaPrimary),
                    ctaSecondary: withVisible(siteData.hero.ctaSecondary),
                    backgroundImage: withVisible(siteData.hero.backgroundImage || ''),
                },
                whyChooseUs: siteData.whyChooseUs.map(item => ({
                    title: item.title,
                    description: item.description,
                    icon: item.icon,
                    visible: true,
                })),
                intro: {
                    title: withVisible(siteData.intro.title),
                    content: withVisible(siteData.intro.content),
                },
                amenities: siteData.amenities.map(amenity => ({
                    name: amenity.name,
                    description: amenity.description,
                    icon: amenity.icon,
                    category: amenity.category,
                    visible: true,
                })),
                auditLog: [],
            };

            await Hotel.create(hotelData);
            console.log('✅ Hotel data seeded successfully');
        } else {
            console.log('📊 Hotel Data Exists. Not Seeding Hotel.');
        }
    } catch (error) {
        console.error('❌ Error seeding hotel data:', error);
    }
}
