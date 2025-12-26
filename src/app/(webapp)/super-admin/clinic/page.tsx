'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
    Hospital,
    Stethoscope,
    Navigation,
    Share2,
    Megaphone,
    Award,
    FileText,
    Save,
    Eye,
    EyeOff,
    Edit2,
    X,
    Check,
    Loader2,
    RefreshCw,
    LucideIcon,
} from 'lucide-react';

// Types for clinic data
interface VisibleField<T> {
    value: T;
    visible: boolean;
}

interface ClinicData {
    _id: string;
    clinic: {
        name: VisibleField<string>;
        tagline: VisibleField<string>;
        fullName: VisibleField<string>;
        description: VisibleField<string>;
        phone: VisibleField<string>;
        email: VisibleField<string>;
        whatsapp: VisibleField<string>;
        address: VisibleField<{
            line1: string;
            line2: string;
            city: string;
            state: string;
            pincode: string;
        }>;
        fullAddress: VisibleField<string>;
        mapUrl: VisibleField<string>;
        mapEmbed: VisibleField<string>;
        timings: VisibleField<{
            weekdays: string;
            saturday: string;
            sunday: string;
        }>;
        parking: VisibleField<string>;
    };
    doctor: {
        name: VisibleField<string>;
        firstName: VisibleField<string>;
        lastName: VisibleField<string>;
        title: VisibleField<string>;
        degrees: VisibleField<string>;
        designation: VisibleField<string>;
        dciId: VisibleField<string>;
        experience: VisibleField<string>;
        bio: VisibleField<string>;
        philosophy: VisibleField<string>;
        specializations: VisibleField<string[]>;
        approach: VisibleField<string>;
    };
    navigation: Array<{
        label: string;
        href: string;
        visible: boolean;
    }>;
    social: {
        facebook: VisibleField<string>;
        instagram: VisibleField<string>;
        whatsapp: VisibleField<string>;
    };
    hero: {
        headline: VisibleField<string>;
        subheadline: VisibleField<string>;
        ctaPrimary: VisibleField<string>;
        ctaSecondary: VisibleField<string>;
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
    clinicFeatures: Array<{
        text: string;
        visible: boolean;
    }>;
}

type TabKey = 'clinic' | 'doctor' | 'navigation' | 'social' | 'hero' | 'whyChooseUs' | 'intro';

const tabs: { key: TabKey; label: string; icon: LucideIcon }[] = [
    { key: 'clinic', label: 'Clinic Details', icon: Hospital },
    { key: 'doctor', label: 'Doctor Info', icon: Stethoscope },
    { key: 'navigation', label: 'Navigation', icon: Navigation },
    { key: 'social', label: 'Social Links', icon: Share2 },
    { key: 'hero', label: 'Hero Section', icon: Megaphone },
    { key: 'whyChooseUs', label: 'Why Choose Us', icon: Award },
    { key: 'intro', label: 'Intro & Features', icon: FileText },
];

export default function ClinicManagementPage() {
    const [clinicData, setClinicData] = useState<ClinicData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<TabKey>('clinic');
    const [editMode, setEditMode] = useState(false);
    const [editedData, setEditedData] = useState<Record<string, unknown>>({});

    // Fetch clinic data
    const fetchClinicData = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/clinic');
            const result = await response.json();
            if (result.success) {
                setClinicData(result.data);
            } else {
                toast.error(result.error || 'Failed to fetch clinic data');
            }
        } catch {
            toast.error('Failed to fetch clinic data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClinicData();
    }, []);

    // Enter edit mode for current tab
    const enterEditMode = () => {
        if (!clinicData) return;

        if (activeTab === 'intro') {
            // For intro tab, include clinicFeatures
            setEditedData({
                intro: JSON.parse(JSON.stringify(clinicData.intro)),
                clinicFeatures: JSON.parse(JSON.stringify(clinicData.clinicFeatures)),
            });
        } else {
            setEditedData({
                [activeTab]: JSON.parse(JSON.stringify(clinicData[activeTab])),
            });
        }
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
            if (activeTab === 'intro') {
                // Save intro section
                const introResponse = await fetch('/api/clinic', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ section: 'intro', data: editedData.intro }),
                });
                const introResult = await introResponse.json();
                if (!introResult.success) {
                    throw new Error(introResult.error);
                }

                // Save clinicFeatures section
                const featuresResponse = await fetch('/api/clinic', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ section: 'clinicFeatures', data: editedData.clinicFeatures }),
                });
                const featuresResult = await featuresResponse.json();
                if (!featuresResult.success) {
                    throw new Error(featuresResult.error);
                }
            } else {
                const response = await fetch('/api/clinic', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ section: activeTab, data: editedData[activeTab] }),
                });
                const result = await response.json();
                if (!result.success) {
                    throw new Error(result.error);
                }
            }

            toast.success('Changes saved successfully');
            setEditMode(false);
            setEditedData({});
            fetchClinicData(); // Refresh data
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

    // Render visibility toggle button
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
        field: VisibleField<string>,
        path: string[],
        multiline = false
    ) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const getNestedValue = (obj: any, keys: string[]): VisibleField<string> | undefined => {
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
                            value={currentData?.value || ''}
                            onChange={e => updateFieldValue([...path, 'value'], e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            rows={3}
                        />
                    ) : (
                        <input
                            type="text"
                            value={currentData?.value || ''}
                            onChange={e => updateFieldValue([...path, 'value'], e.target.value)}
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

    // Render clinic details tab
    const renderClinicTab = () => {
        const data = clinicData?.clinic;
        if (!data) return null;

        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {renderVisibleField('Clinic Name', data.name, ['clinic', 'name'])}
                    {renderVisibleField('Tagline', data.tagline, ['clinic', 'tagline'])}
                    {renderVisibleField('Full Name', data.fullName, ['clinic', 'fullName'])}
                    {renderVisibleField('Phone', data.phone, ['clinic', 'phone'])}
                    {renderVisibleField('Email', data.email, ['clinic', 'email'])}
                    {renderVisibleField('WhatsApp', data.whatsapp, ['clinic', 'whatsapp'])}
                </div>
                {renderVisibleField('Description', data.description, ['clinic', 'description'], true)}
                {renderVisibleField('Full Address', data.fullAddress, ['clinic', 'fullAddress'])}

                {/* Address sub-fields */}
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-700">Address Details</h4>
                        {editMode && (
                            <VisibilityToggle
                                visible={
                                    (editedData.clinic as typeof data)?.address?.visible ?? data.address.visible
                                }
                                onClick={() => toggleVisibility(['clinic', 'address', 'visible'])}
                            />
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {['line1', 'line2', 'city', 'state', 'pincode'].map(field => {
                            const editedAddr = (editedData.clinic as typeof data)?.address?.value;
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
                                                if (!newData.clinic) newData.clinic = { ...data };
                                                newData.clinic.address.value[field] = e.target.value;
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
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-700">Clinic Timings</h4>
                        {editMode && (
                            <VisibilityToggle
                                visible={
                                    (editedData.clinic as typeof data)?.timings?.visible ?? data.timings.visible
                                }
                                onClick={() => toggleVisibility(['clinic', 'timings', 'visible'])}
                            />
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {['weekdays', 'saturday', 'sunday'].map(day => {
                            const editedTimings = (editedData.clinic as typeof data)?.timings?.value;
                            const val = editMode && editedTimings
                                ? editedTimings[day as keyof typeof editedTimings]
                                : data.timings.value[day as keyof typeof data.timings.value];
                            return (
                                <div key={day}>
                                    <label className="text-xs text-gray-500 capitalize">{day}</label>
                                    {editMode ? (
                                        <input
                                            type="text"
                                            value={val || ''}
                                            onChange={e => {
                                                const newData = JSON.parse(JSON.stringify(editedData));
                                                if (!newData.clinic) newData.clinic = { ...data };
                                                newData.clinic.timings.value[day] = e.target.value;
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

                {renderVisibleField('Parking Info', data.parking, ['clinic', 'parking'])}
                {renderVisibleField('Map URL', data.mapUrl, ['clinic', 'mapUrl'])}
                {renderVisibleField('Map Embed', data.mapEmbed, ['clinic', 'mapEmbed'], true)}
            </div>
        );
    };

    // Render doctor info tab
    const renderDoctorTab = () => {
        const data = clinicData?.doctor;
        if (!data) return null;

        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {renderVisibleField('Title', data.title, ['doctor', 'title'])}
                    {renderVisibleField('First Name', data.firstName, ['doctor', 'firstName'])}
                    {renderVisibleField('Last Name', data.lastName, ['doctor', 'lastName'])}
                    {renderVisibleField('Full Name', data.name, ['doctor', 'name'])}
                    {renderVisibleField('Degrees', data.degrees, ['doctor', 'degrees'])}
                    {renderVisibleField('Designation', data.designation, ['doctor', 'designation'])}
                    {renderVisibleField('DCI ID', data.dciId, ['doctor', 'dciId'])}
                    {renderVisibleField('Experience', data.experience, ['doctor', 'experience'])}
                </div>
                {renderVisibleField('Bio', data.bio, ['doctor', 'bio'], true)}
                {renderVisibleField('Philosophy', data.philosophy, ['doctor', 'philosophy'], true)}
                {renderVisibleField('Approach', data.approach, ['doctor', 'approach'], true)}

                {/* Specializations */}
                <div className="border border-gray-200 rounded-lg p-4 bg-white">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700">Specializations</label>
                        {editMode && (
                            <VisibilityToggle
                                visible={
                                    (editedData.doctor as typeof data)?.specializations?.visible ?? data.specializations.visible
                                }
                                onClick={() => toggleVisibility(['doctor', 'specializations', 'visible'])}
                            />
                        )}
                    </div>
                    {editMode ? (
                        <textarea
                            value={(
                                (editedData.doctor as typeof data)?.specializations?.value ?? data.specializations.value
                            ).join('\n')}
                            onChange={e => {
                                const newData = JSON.parse(JSON.stringify(editedData));
                                if (!newData.doctor) newData.doctor = { ...data };
                                newData.doctor.specializations.value = e.target.value.split('\n').filter(Boolean);
                                setEditedData(newData);
                            }}
                            placeholder="One specialization per line"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            rows={4}
                        />
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {data.specializations.value.map((spec, i) => (
                                <span key={i} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                                    {spec}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // Render navigation tab
    const renderNavigationTab = () => {
        const data = clinicData?.navigation;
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
        const data = clinicData?.social;
        if (!data) return null;

        return (
            <div className="space-y-4">
                {renderVisibleField('Facebook URL', data.facebook, ['social', 'facebook'])}
                {renderVisibleField('Instagram URL', data.instagram, ['social', 'instagram'])}
                {renderVisibleField('WhatsApp URL', data.whatsapp, ['social', 'whatsapp'])}
            </div>
        );
    };

    // Render hero tab
    const renderHeroTab = () => {
        const data = clinicData?.hero;
        if (!data) return null;

        return (
            <div className="space-y-4">
                {renderVisibleField('Headline', data.headline, ['hero', 'headline'])}
                {renderVisibleField('Subheadline', data.subheadline, ['hero', 'subheadline'], true)}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {renderVisibleField('Primary CTA', data.ctaPrimary, ['hero', 'ctaPrimary'])}
                    {renderVisibleField('Secondary CTA', data.ctaSecondary, ['hero', 'ctaSecondary'])}
                </div>
            </div>
        );
    };

    // Render Why Choose Us tab
    const renderWhyChooseUsTab = () => {
        const data = clinicData?.whyChooseUs;
        if (!data) return null;

        const editData = editedData.whyChooseUs as typeof data;

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(editMode ? editData : data).map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">
                                    {item.icon === 'Heart' && '❤️'}
                                    {item.icon === 'Zap' && '⚡'}
                                    {item.icon === 'MessageCircle' && '💬'}
                                    {item.icon === 'Shield' && '🛡️'}
                                    {item.icon === 'Smile' && '😊'}
                                    {item.icon === 'IndianRupee' && '₹'}
                                </span>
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

    // Render Intro & Features tab
    const renderIntroTab = () => {
        const introData = clinicData?.intro;
        const featuresData = clinicData?.clinicFeatures;
        if (!introData || !featuresData) return null;

        const editIntro = editedData.intro as typeof introData;
        const editFeatures = editedData.clinicFeatures as typeof featuresData;

        return (
            <div className="space-y-6">
                {/* Intro Section */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900">Introduction</h3>
                    {renderVisibleField('Title', introData.title, ['intro', 'title'])}
                    {renderVisibleField('Content', introData.content, ['intro', 'content'], true)}
                </div>

                {/* Clinic Features */}
                <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Clinic Features</h3>
                    <div className="space-y-2">
                        {(editMode ? editFeatures : featuresData).map((feature, index) => (
                            <div
                                key={index}
                                className="border border-gray-200 rounded-lg p-3 bg-white flex items-center gap-3"
                            >
                                {editMode ? (
                                    <>
                                        <input
                                            type="text"
                                            value={feature.text}
                                            onChange={e => {
                                                const newFeatures = [...editFeatures];
                                                newFeatures[index].text = e.target.value;
                                                setEditedData({ ...editedData, clinicFeatures: newFeatures });
                                            }}
                                            className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                                        />
                                        <VisibilityToggle
                                            visible={feature.visible}
                                            onClick={() => {
                                                const newFeatures = [...editFeatures];
                                                newFeatures[index].visible = !newFeatures[index].visible;
                                                setEditedData({ ...editedData, clinicFeatures: newFeatures });
                                            }}
                                        />
                                    </>
                                ) : (
                                    <>
                                        <span className="text-green-500">✓</span>
                                        <span className={`flex-1 ${!feature.visible ? 'opacity-50' : ''}`}>
                                            {feature.text}
                                        </span>
                                        {!feature.visible && (
                                            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
                                                Hidden
                                            </span>
                                        )}
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    // Render active tab content
    const renderTabContent = () => {
        switch (activeTab) {
            case 'clinic':
                return renderClinicTab();
            case 'doctor':
                return renderDoctorTab();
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

    if (!clinicData) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No clinic data found.</p>
                <button
                    onClick={fetchClinicData}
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
                    <h1 className="text-2xl font-bold text-gray-900">Manage Clinic Data</h1>
                    <p className="text-gray-500">Configure clinic information, doctor details, and website content</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={fetchClinicData}
                        disabled={loading}
                        className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                        title="Refresh data"
                    >
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    {editMode ? (
                        <>
                            <button
                                onClick={cancelEditMode}
                                className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 flex items-center gap-2"
                            >
                                <X className="w-4 h-4" />
                                Cancel
                            </button>
                            <button
                                onClick={saveChanges}
                                disabled={saving}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-50"
                            >
                                {saving ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Check className="w-4 h-4" />
                                )}
                                Save Changes
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={enterEditMode}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                        >
                            <Edit2 className="w-4 h-4" />
                            Edit {tabs.find(t => t.key === activeTab)?.label}
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="flex gap-1 overflow-x-auto pb-px">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => {
                                    if (editMode) {
                                        if (confirm('You have unsaved changes. Discard and switch tabs?')) {
                                            cancelEditMode();
                                            setActiveTab(tab.key);
                                        }
                                    } else {
                                        setActiveTab(tab.key);
                                    }
                                }}
                                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${isActive
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Tab Content */}
            <div className="bg-gray-50 rounded-xl p-6">{renderTabContent()}</div>
        </div>
    );
}
