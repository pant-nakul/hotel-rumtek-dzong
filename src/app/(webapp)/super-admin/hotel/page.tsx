'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
    Hotel,
    User,
    Navigation,
    Share2,
    Megaphone,
    Award,
    FileText,
    Save,
    Eye,
    EyeOff,
    Loader2,
    RefreshCw,
    LucideIcon,
    X,
    Check,
    ImageIcon,
    Sparkles,
} from 'lucide-react';

// Types for hotel data
interface VisibleField<T> {
    value: T;
    visible: boolean;
}

interface HotelData {
    _id: string;
    hotel: {
        name: VisibleField<string>;
        tagline: VisibleField<string>;
        fullName: VisibleField<string>;
        description: VisibleField<string>;
        starRating: VisibleField<number>;
        phone: VisibleField<string>;
        email: VisibleField<string>;
        whatsapp: VisibleField<string>;
        address: VisibleField<{
            line1: string;
            line2: string;
            city: string;
            state: string;
            country: string;
            pincode: string;
        }>;
        fullAddress: VisibleField<string>;
        mapUrl: VisibleField<string>;
        mapEmbed: VisibleField<string>;
        timings: VisibleField<{
            checkIn: string;
            checkOut: string;
            frontDesk: string;
        }>;
        parking: VisibleField<string>;
        policies: VisibleField<{
            cancellation: string;
            pets: string;
            smoking: string;
            children: string;
            payment: string;
        }>;
    };
    manager: {
        name: VisibleField<string>;
        firstName: VisibleField<string>;
        lastName: VisibleField<string>;
        title: VisibleField<string>;
        designation: VisibleField<string>;
        experience: VisibleField<string>;
        bio: VisibleField<string>;
        philosophy: VisibleField<string>;
        expertise: VisibleField<string[]>;
        approach: VisibleField<string>;
        imageUrl: VisibleField<string>;
    };
    images: {
        heroImage: VisibleField<string>;
        logo: VisibleField<string>;
        gallery: Array<{
            url: string;
            caption: string;
            visible: boolean;
        }>;
    };
    navigation: Array<{
        label: string;
        href: string;
        visible: boolean;
    }>;
    social: {
        facebook: VisibleField<string>;
        instagram: VisibleField<string>;
        twitter: VisibleField<string>;
        tripadvisor: VisibleField<string>;
        whatsapp: VisibleField<string>;
    };
    hero: {
        headline: VisibleField<string>;
        subheadline: VisibleField<string>;
        ctaPrimary: VisibleField<string>;
        ctaSecondary: VisibleField<string>;
        backgroundImage: VisibleField<string>;
    };
    whyChooseUs: Array<{
        title: string;
        description: string;
        icon: string;
        visible: boolean;
    }>;
    intro: {
        title: VisibleField<string>;
        content: VisibleField<string>;
    };
    amenities: Array<{
        name: string;
        description: string;
        icon: string;
        category: string;
        visible: boolean;
    }>;
}

type TabKey = 'hotel' | 'manager' | 'images' | 'navigation' | 'social' | 'hero' | 'whyChooseUs' | 'intro' | 'amenities';

const tabs: { key: TabKey; label: string; icon: LucideIcon }[] = [
    { key: 'hotel', label: 'Hotel Details', icon: Hotel },
    { key: 'manager', label: 'Manager Info', icon: User },
    { key: 'images', label: 'Images', icon: ImageIcon },
    { key: 'navigation', label: 'Navigation', icon: Navigation },
    { key: 'social', label: 'Social Links', icon: Share2 },
    { key: 'hero', label: 'Hero Section', icon: Megaphone },
    { key: 'whyChooseUs', label: 'Why Choose Us', icon: Award },
    { key: 'intro', label: 'Introduction', icon: FileText },
    { key: 'amenities', label: 'Amenities', icon: Sparkles },
];

export default function HotelManagementPage() {
    const [hotelData, setHotelData] = useState<HotelData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<TabKey>('hotel');
    const [editMode, setEditMode] = useState(false);
    const [editedData, setEditedData] = useState<Record<string, unknown>>({});

    // Fetch hotel data
    const fetchHotelData = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/hotel');
            const result = await response.json();
            if (result.success) {
                setHotelData(result.data);
            } else {
                toast.error(result.error || 'Failed to fetch hotel data');
            }
        } catch {
            toast.error('Failed to fetch hotel data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHotelData();
    }, []);

    // Enter edit mode for current tab
    const enterEditMode = () => {
        if (!hotelData) return;
        setEditedData({
            [activeTab]: JSON.parse(JSON.stringify(hotelData[activeTab as keyof HotelData])),
        });
        setEditMode(true);
    };

    // Cancel edit mode
    const cancelEditMode = () => {
        setEditedData({});
        setEditMode(false);
    };

    // Save changes for active tab
    const saveChanges = async () => {
        setSaving(true);
        try {
            const response = await fetch('/api/hotel', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ section: activeTab, data: editedData[activeTab] }),
            });
            const result = await response.json();
            if (!result.success) {
                throw new Error(result.error);
            }

            toast.success('Changes saved successfully');
            setEditMode(false);
            setEditedData({});
            fetchHotelData();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to save changes');
        } finally {
            setSaving(false);
        }
    };

    // Toggle visibility for a field
    const toggleVisibility = (path: string[]) => {
        setEditedData(prev => {
            const newData = JSON.parse(JSON.stringify(prev));
            let current = newData;
            for (let i = 0; i < path.length - 1; i++) {
                current = current[path[i]];
            }
            const lastKey = path[path.length - 1];
            if (typeof current[lastKey] === 'object' && 'visible' in current[lastKey]) {
                current[lastKey].visible = !current[lastKey].visible;
            } else if (typeof current[lastKey] === 'boolean') {
                current[lastKey] = !current[lastKey];
            }
            return newData;
        });
    };

    // Update field value
    const updateFieldValue = (path: string[], value: unknown) => {
        setEditedData(prev => {
            const newData = JSON.parse(JSON.stringify(prev));
            let current = newData;
            for (let i = 0; i < path.length - 1; i++) {
                current = current[path[i]];
            }
            const lastKey = path[path.length - 1];
            if (typeof current[lastKey] === 'object' && 'value' in current[lastKey]) {
                current[lastKey].value = value;
            } else {
                current[lastKey] = value;
            }
            return newData;
        });
    };

    // Visibility toggle button component
    const VisibilityToggle = ({ visible, onClick }: { visible: boolean; onClick: () => void }) => (
        <button
            type="button"
            onClick={onClick}
            className={`p-1.5 rounded-lg transition-colors ${visible ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                }`}
            title={visible ? 'Visible on public pages' : 'Hidden from public pages'}
        >
            {visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
    );

    // Render a visible field
    const renderVisibleField = (
        label: string,
        field: VisibleField<string> | VisibleField<number>,
        path: string[],
        multiline = false,
        type: 'text' | 'number' = 'text'
    ) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const getNestedValue = (obj: any, keys: string[]): VisibleField<string | number> | undefined => {
            return keys.reduce((acc, key) => acc?.[key], obj);
        };
        const currentData = editMode ? getNestedValue(editedData, path) : field;

        return (
            <div className="border border-gray-200 rounded-lg p-4 bg-white">
                <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-gray-700">{label}</label>
                    {editMode && (
                        <VisibilityToggle
                            visible={currentData?.visible ?? true}
                            onClick={() => toggleVisibility([...path, 'visible'])}
                        />
                    )}
                </div>
                {editMode ? (
                    multiline ? (
                        <textarea
                            value={String(currentData?.value || '')}
                            onChange={e => updateFieldValue([...path, 'value'], e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            rows={3}
                        />
                    ) : (
                        <input
                            type={type}
                            value={currentData?.value || ''}
                            onChange={e => updateFieldValue([...path, 'value'], type === 'number' ? Number(e.target.value) : e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    )
                ) : (
                    <div className="flex items-center gap-2">
                        <p className={`text-gray-900 ${!field.visible ? 'opacity-50' : ''}`}>
                            {field.value || <span className="text-gray-400 italic">Not set</span>}
                        </p>
                        {!field.visible && (
                            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">Hidden</span>
                        )}
                    </div>
                )}
            </div>
        );
    };

    // Render hotel details tab
    const renderHotelTab = () => {
        const data = hotelData?.hotel;
        if (!data) return null;

        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {renderVisibleField('Hotel Name', data.name, ['hotel', 'name'])}
                    {renderVisibleField('Tagline', data.tagline, ['hotel', 'tagline'])}
                    {renderVisibleField('Full Name', data.fullName, ['hotel', 'fullName'])}
                    {renderVisibleField('Star Rating', data.starRating, ['hotel', 'starRating'], false, 'number')}
                    {renderVisibleField('Phone', data.phone, ['hotel', 'phone'])}
                    {renderVisibleField('Email', data.email, ['hotel', 'email'])}
                    {renderVisibleField('WhatsApp', data.whatsapp, ['hotel', 'whatsapp'])}
                </div>
                {renderVisibleField('Description', data.description, ['hotel', 'description'], true)}
                {renderVisibleField('Full Address', data.fullAddress, ['hotel', 'fullAddress'])}

                {/* Address sub-fields */}
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <h4 className="font-medium text-gray-700 mb-3">Address Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {['line1', 'line2', 'city', 'state', 'country', 'pincode'].map(field => {
                            const editedAddr = (editedData.hotel as typeof data)?.address?.value;
                            const val = editMode && editedAddr
                                ? editedAddr[field as keyof typeof editedAddr]
                                : data.address.value[field as keyof typeof data.address.value];
                            return (
                                <div key={field}>
                                    <label className="text-xs text-gray-500 capitalize">{field}</label>
                                    {editMode ? (
                                        <input
                                            type="text"
                                            value={val || ''}
                                            onChange={e => {
                                                const newData = JSON.parse(JSON.stringify(editedData));
                                                if (!newData.hotel) newData.hotel = { ...data };
                                                newData.hotel.address.value[field] = e.target.value;
                                                setEditedData(newData);
                                            }}
                                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                        />
                                    ) : (
                                        <p className="text-gray-900 text-sm">{val || '-'}</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Timings */}
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <h4 className="font-medium text-gray-700 mb-3">Hotel Timings</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {['checkIn', 'checkOut', 'frontDesk'].map(time => {
                            const editedTimings = (editedData.hotel as typeof data)?.timings?.value;
                            const val = editMode && editedTimings
                                ? editedTimings[time as keyof typeof editedTimings]
                                : data.timings.value[time as keyof typeof data.timings.value];
                            return (
                                <div key={time}>
                                    <label className="text-xs text-gray-500 capitalize">{time.replace(/([A-Z])/g, ' $1')}</label>
                                    {editMode ? (
                                        <input
                                            type="text"
                                            value={val || ''}
                                            onChange={e => {
                                                const newData = JSON.parse(JSON.stringify(editedData));
                                                if (!newData.hotel) newData.hotel = { ...data };
                                                newData.hotel.timings.value[time] = e.target.value;
                                                setEditedData(newData);
                                            }}
                                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                        />
                                    ) : (
                                        <p className="text-gray-900 text-sm">{val || '-'}</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {renderVisibleField('Parking Info', data.parking, ['hotel', 'parking'])}
                {renderVisibleField('Map URL', data.mapUrl, ['hotel', 'mapUrl'])}
                {renderVisibleField('Map Embed', data.mapEmbed, ['hotel', 'mapEmbed'], true)}
            </div>
        );
    };

    // Render manager info tab
    const renderManagerTab = () => {
        const data = hotelData?.manager;
        if (!data) return null;

        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {renderVisibleField('Title', data.title, ['manager', 'title'])}
                    {renderVisibleField('First Name', data.firstName, ['manager', 'firstName'])}
                    {renderVisibleField('Last Name', data.lastName, ['manager', 'lastName'])}
                    {renderVisibleField('Full Name', data.name, ['manager', 'name'])}
                    {renderVisibleField('Designation', data.designation, ['manager', 'designation'])}
                    {renderVisibleField('Experience', data.experience, ['manager', 'experience'])}
                    {renderVisibleField('Image URL', data.imageUrl, ['manager', 'imageUrl'])}
                </div>
                {renderVisibleField('Bio', data.bio, ['manager', 'bio'], true)}
                {renderVisibleField('Philosophy', data.philosophy, ['manager', 'philosophy'], true)}
                {renderVisibleField('Approach', data.approach, ['manager', 'approach'], true)}

                {/* Expertise */}
                <div className="border border-gray-200 rounded-lg p-4 bg-white">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700">Expertise</label>
                        {editMode && (
                            <VisibilityToggle
                                visible={
                                    (editedData.manager as typeof data)?.expertise?.visible ?? data.expertise.visible
                                }
                                onClick={() => toggleVisibility(['manager', 'expertise', 'visible'])}
                            />
                        )}
                    </div>
                    {editMode ? (
                        <textarea
                            value={(
                                (editedData.manager as typeof data)?.expertise?.value ?? data.expertise.value
                            ).join('\n')}
                            onChange={e => {
                                const newData = JSON.parse(JSON.stringify(editedData));
                                if (!newData.manager) newData.manager = { ...data };
                                newData.manager.expertise.value = e.target.value.split('\n').filter(Boolean);
                                setEditedData(newData);
                            }}
                            placeholder="One expertise per line"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            rows={4}
                        />
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {data.expertise.value.map((exp, i) => (
                                <span key={i} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                                    {exp}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // Render images tab
    const renderImagesTab = () => {
        const data = hotelData?.images;
        if (!data) return null;

        return (
            <div className="space-y-4">
                {renderVisibleField('Hero Image URL', data.heroImage, ['images', 'heroImage'])}
                {renderVisibleField('Logo URL', data.logo, ['images', 'logo'])}

                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <h4 className="font-medium text-gray-700 mb-3">Gallery Images</h4>
                    <p className="text-sm text-gray-500 mb-4">Add public image URLs for the hotel gallery</p>
                    {data.gallery.length === 0 ? (
                        <p className="text-gray-400 italic">No gallery images added yet</p>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {data.gallery.map((img, index) => (
                                <div key={index} className="relative">
                                    <img src={img.url} alt={img.caption} className="w-full h-32 object-cover rounded-lg" />
                                    <p className="text-xs text-gray-600 mt-1">{img.caption}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // Render navigation tab
    const renderNavigationTab = () => {
        const data = hotelData?.navigation;
        if (!data) return null;

        const editNavData = editedData.navigation as typeof data;

        return (
            <div className="space-y-3">
                {(editMode ? editNavData : data).map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white flex items-center gap-4">
                        <div className="flex-1 grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs text-gray-500">Label</label>
                                {editMode ? (
                                    <input
                                        type="text"
                                        value={item.label}
                                        onChange={e => {
                                            const newNav = [...editNavData];
                                            newNav[index].label = e.target.value;
                                            setEditedData({ ...editedData, navigation: newNav });
                                        }}
                                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                    />
                                ) : (
                                    <p className={`text-gray-900 ${!item.visible ? 'opacity-50' : ''}`}>{item.label}</p>
                                )}
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Link</label>
                                {editMode ? (
                                    <input
                                        type="text"
                                        value={item.href}
                                        onChange={e => {
                                            const newNav = [...editNavData];
                                            newNav[index].href = e.target.value;
                                            setEditedData({ ...editedData, navigation: newNav });
                                        }}
                                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                    />
                                ) : (
                                    <p className="text-gray-600 text-sm">{item.href}</p>
                                )}
                            </div>
                        </div>
                        {editMode ? (
                            <VisibilityToggle
                                visible={item.visible}
                                onClick={() => {
                                    const newNav = [...editNavData];
                                    newNav[index].visible = !newNav[index].visible;
                                    setEditedData({ ...editedData, navigation: newNav });
                                }}
                            />
                        ) : (
                            !item.visible && (
                                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">Hidden</span>
                            )
                        )}
                    </div>
                ))}
            </div>
        );
    };

    // Render social tab
    const renderSocialTab = () => {
        const data = hotelData?.social;
        if (!data) return null;

        return (
            <div className="space-y-4">
                {renderVisibleField('Facebook URL', data.facebook, ['social', 'facebook'])}
                {renderVisibleField('Instagram URL', data.instagram, ['social', 'instagram'])}
                {renderVisibleField('Twitter URL', data.twitter, ['social', 'twitter'])}
                {renderVisibleField('TripAdvisor URL', data.tripadvisor, ['social', 'tripadvisor'])}
                {renderVisibleField('WhatsApp URL', data.whatsapp, ['social', 'whatsapp'])}
            </div>
        );
    };

    // Render hero tab
    const renderHeroTab = () => {
        const data = hotelData?.hero;
        if (!data) return null;

        return (
            <div className="space-y-4">
                {renderVisibleField('Headline', data.headline, ['hero', 'headline'])}
                {renderVisibleField('Subheadline', data.subheadline, ['hero', 'subheadline'], true)}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {renderVisibleField('Primary CTA', data.ctaPrimary, ['hero', 'ctaPrimary'])}
                    {renderVisibleField('Secondary CTA', data.ctaSecondary, ['hero', 'ctaSecondary'])}
                </div>
                {renderVisibleField('Background Image URL', data.backgroundImage, ['hero', 'backgroundImage'])}
            </div>
        );
    };

    // Render Why Choose Us tab
    const renderWhyChooseUsTab = () => {
        const data = hotelData?.whyChooseUs;
        if (!data) return null;

        const editData = editedData.whyChooseUs as typeof data;

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(editMode ? editData : data).map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">📍</span>
                                {editMode ? (
                                    <input
                                        type="text"
                                        value={item.title}
                                        onChange={e => {
                                            const newData = [...editData];
                                            newData[index].title = e.target.value;
                                            setEditedData({ ...editedData, whyChooseUs: newData });
                                        }}
                                        className="font-medium px-2 py-1 border border-gray-300 rounded"
                                    />
                                ) : (
                                    <h4 className={`font-medium ${!item.visible ? 'opacity-50' : ''}`}>{item.title}</h4>
                                )}
                            </div>
                            {editMode ? (
                                <VisibilityToggle
                                    visible={item.visible}
                                    onClick={() => {
                                        const newData = [...editData];
                                        newData[index].visible = !newData[index].visible;
                                        setEditedData({ ...editedData, whyChooseUs: newData });
                                    }}
                                />
                            ) : (
                                !item.visible && (
                                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">Hidden</span>
                                )
                            )}
                        </div>
                        {editMode ? (
                            <>
                                <textarea
                                    value={item.description}
                                    onChange={e => {
                                        const newData = [...editData];
                                        newData[index].description = e.target.value;
                                        setEditedData({ ...editedData, whyChooseUs: newData });
                                    }}
                                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm mb-2"
                                    rows={2}
                                />
                                <div>
                                    <label className="text-xs text-gray-500">Icon name</label>
                                    <input
                                        type="text"
                                        value={item.icon}
                                        onChange={e => {
                                            const newData = [...editData];
                                            newData[index].icon = e.target.value;
                                            setEditedData({ ...editedData, whyChooseUs: newData });
                                        }}
                                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                    />
                                </div>
                            </>
                        ) : (
                            <p className={`text-gray-600 text-sm ${!item.visible ? 'opacity-50' : ''}`}>
                                {item.description}
                            </p>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    // Render Intro tab
    const renderIntroTab = () => {
        const data = hotelData?.intro;
        if (!data) return null;

        return (
            <div className="space-y-4">
                {renderVisibleField('Title', data.title, ['intro', 'title'])}
                {renderVisibleField('Content', data.content, ['intro', 'content'], true)}
            </div>
        );
    };

    // Render Amenities tab
    const renderAmenitiesTab = () => {
        const data = hotelData?.amenities;
        if (!data) return null;

        const editData = editedData.amenities as typeof data;

        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(editMode ? editData : data).map((item, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                            <div className="flex items-start justify-between mb-2">
                                {editMode ? (
                                    <input
                                        type="text"
                                        value={item.name}
                                        onChange={e => {
                                            const newData = [...editData];
                                            newData[index].name = e.target.value;
                                            setEditedData({ ...editedData, amenities: newData });
                                        }}
                                        className="font-medium px-2 py-1 border border-gray-300 rounded text-sm flex-1"
                                    />
                                ) : (
                                    <h4 className={`font-medium ${!item.visible ? 'opacity-50' : ''}`}>{item.name}</h4>
                                )}
                                {editMode ? (
                                    <VisibilityToggle
                                        visible={item.visible}
                                        onClick={() => {
                                            const newData = [...editData];
                                            newData[index].visible = !newData[index].visible;
                                            setEditedData({ ...editedData, amenities: newData });
                                        }}
                                    />
                                ) : (
                                    !item.visible && (
                                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">Hidden</span>
                                    )
                                )}
                            </div>
                            {editMode ? (
                                <textarea
                                    value={item.description}
                                    onChange={e => {
                                        const newData = [...editData];
                                        newData[index].description = e.target.value;
                                        setEditedData({ ...editedData, amenities: newData });
                                    }}
                                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                    rows={2}
                                />
                            ) : (
                                <p className={`text-gray-600 text-sm ${!item.visible ? 'opacity-50' : ''}`}>
                                    {item.description}
                                </p>
                            )}
                            <span className="inline-block mt-2 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">
                                {item.category}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    // Render active tab content
    const renderTabContent = () => {
        switch (activeTab) {
            case 'hotel':
                return renderHotelTab();
            case 'manager':
                return renderManagerTab();
            case 'images':
                return renderImagesTab();
            case 'navigation':
                return renderNavigationTab();
            case 'social':
                return renderSocialTab();
            case 'hero':
                return renderHeroTab();
            case 'whyChooseUs':
                return renderWhyChooseUsTab();
            case 'intro':
                return renderIntroTab();
            case 'amenities':
                return renderAmenitiesTab();
            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!hotelData) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No hotel data found. Please run seed first.</p>
                <button
                    onClick={fetchHotelData}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-6xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Manage Hotel Data</h1>
                    <p className="text-gray-500">Configure hotel information, manager details, and website content</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchHotelData}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                        title="Refresh data"
                    >
                        <RefreshCw className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 pb-4">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.key}
                            onClick={() => {
                                if (editMode) {
                                    cancelEditMode();
                                }
                                setActiveTab(tab.key);
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${activeTab === tab.key
                                ? 'bg-indigo-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            <Icon className="w-4 h-4" />
                            <span className="text-sm font-medium">{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            <div className="bg-gray-50 rounded-xl p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {tabs.find(t => t.key === activeTab)?.label}
                    </h2>
                    {!editMode ? (
                        <button
                            onClick={enterEditMode}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                        >
                            <Save className="w-4 h-4" />
                            Edit Section
                        </button>
                    ) : (
                        <div className="flex gap-2">
                            <button
                                onClick={cancelEditMode}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                            >
                                <X className="w-4 h-4" />
                                Cancel
                            </button>
                            <button
                                onClick={saveChanges}
                                disabled={saving}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                            >
                                {saving ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Check className="w-4 h-4" />
                                )}
                                Save Changes
                            </button>
                        </div>
                    )}
                </div>
                {renderTabContent()}
            </div>
        </div>
    );
}
