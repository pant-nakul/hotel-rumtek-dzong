'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { MoreVertical } from 'lucide-react';

export interface ActionItem {
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    className?: string;
    show?: boolean;
}

interface ActionDropdownProps {
    actions: ActionItem[];
}

interface Position {
    top?: number;
    bottom?: number;
    right: number;
}

export function ActionDropdown({ actions }: ActionDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState<Position>({ right: 0 });
    const buttonRef = useRef<HTMLButtonElement>(null);

    // Filter actions that should be shown
    const visibleActions = actions.filter(action => action.show !== false);

    // Calculate position when opening
    const calculatePosition = useCallback(() => {
        if (!buttonRef.current) return;

        const rect = buttonRef.current.getBoundingClientRect();
        const estimatedDropdownHeight = visibleActions.length * 48 + 16;
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;

        const newPosition: Position = {
            right: window.innerWidth - rect.right,
        };

        // Open upward if not enough space below and enough space above
        if (spaceBelow < estimatedDropdownHeight && spaceAbove > estimatedDropdownHeight) {
            newPosition.bottom = window.innerHeight - rect.top + 4;
        } else {
            newPosition.top = rect.bottom + 4;
        }

        setPosition(newPosition);
    }, [visibleActions.length]);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
                const target = event.target as HTMLElement;
                if (!target.closest('[data-dropdown-menu]')) {
                    setIsOpen(false);
                }
            }
        }

        function handleScroll() {
            if (isOpen) {
                calculatePosition();
            }
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            window.addEventListener('scroll', handleScroll, true);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', handleScroll, true);
        };
    }, [isOpen, calculatePosition]);

    const handleToggle = () => {
        if (!isOpen) {
            calculatePosition();
        }
        setIsOpen(!isOpen);
    };

    // Don't render if no visible actions
    if (visibleActions.length === 0) {
        return null;
    }

    return (
        <>
            {/* Trigger Button */}
            <button
                ref={buttonRef}
                onClick={handleToggle}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                title="Options"
                aria-label="Options"
            >
                <MoreVertical className="w-5 h-5 text-gray-500" />
            </button>

            {/* Dropdown Menu - Fixed position to avoid clipping */}
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Menu */}
                    <div
                        data-dropdown-menu
                        className="fixed w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50 max-h-[70vh] overflow-y-auto"
                        style={{
                            top: position.top !== undefined ? `${position.top}px` : undefined,
                            bottom: position.bottom !== undefined ? `${position.bottom}px` : undefined,
                            right: `${position.right}px`,
                        }}
                    >
                        {visibleActions.map((action, index) => (
                            <button
                                key={index}
                                onClick={() => {
                                    action.onClick();
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors cursor-pointer ${action.className || 'text-gray-700'
                                    }`}
                            >
                                <span className="shrink-0">{action.icon}</span>
                                <span className="font-medium">{action.label}</span>
                            </button>
                        ))}
                    </div>
                </>
            )}
        </>
    );
}
