import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

type SelectSize = 'small' | 'medium';
export interface CustomSelectProps<T> {
    value: T;
    onChange: (value: T) => void;
    options: Option<T>[];
    size?: SelectSize;
    width?: string | number;
    dot?: boolean;
    error?: boolean;
}

export interface Option<T> {
    value: T;
    label: string;
    color?: string;
}

export const CustomSelect = <T,>({ value, onChange, options, size = 'small', width = '180px', dot = false, error = false }: CustomSelectProps<T>) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedOption = options.find(opt => opt.value === value);
    const padding = size === 'small' ? '6px 12px' : '8px 14px';
    const fontSize = size === 'small' ? '0.85rem' : '0.95rem';
    const iconSize = size === 'small' ? 14 : 16;

    // แสดง 'No Select' เมื่อไม่มี options
    if (options.length === 0) {
        return (
            <div className='position-relative' style={{ width, zIndex: 10 }}>
                <button type='button' disabled className='d-flex align-items-center justify-content-between bg-light text-secondary w-100' style={{ borderRadius: '9999px', border: '1px solid #d0d5dd', padding, fontSize, cursor: 'not-allowed', opacity: 0.7 }}>
                    <span className='fw-medium text-muted'>No Select</span>
                    <ChevronDown size={iconSize} className='text-muted' />
                </button>
            </div>
        );
    }

    return (
        <div className='position-relative custom-select-wrapper' ref={dropdownRef} style={{ width, zIndex: 10, overflow: 'visible' }}>
            {/* ปุ่ม Select หลัก */}
            <button type='button' onClick={() => setIsOpen(!isOpen)} className='d-flex align-items-center justify-content-between bg-white text-dark w-100' style={{ borderRadius: '9999px', border: error ? '2px solid #dc3545' : '1px solid #d0d5dd', padding, fontSize, transition: 'all 0.2s ease', width: '100%', minWidth: 0, boxShadow: isOpen ? '0 0 0 3px rgba(13,110,253,0.15)' : 'none' }}>
                <div className='d-flex align-items-center gap-2 flex-grow-1 overflow-hidden'>
                    {selectedOption?.color && dot && (
                        <div style={{ backgroundColor: selectedOption.color, width: 8, height: 8, borderRadius: '50%' }}></div>
                    )}
                    <span className='fw-medium text-truncate flex-grow-1' style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#212529' }}>
                        {selectedOption ? selectedOption.label : '-'}
                    </span>
                </div>
                <ChevronDown size={iconSize} className={`ms-1 text-secondary ${isOpen ? 'rotate-180' : ''}`} style={{ transition: 'transform 0.2s ease' }} />
            </button>

            {/* Dropdown */}
            {isOpen && (
                <div className='position-absolute bg-white border rounded-4 shadow-sm mt-1 show' style={{ width: '100%', left: 0, zIndex: 2000, maxHeight: 200, animation: 'fadeIn 0.15s ease-in-out' }}>
                    {options.map(option => {
                        const isSelected = value === option.value;
                        return (
                            <button key={String(option.value)} onClick={() => { onChange(option.value); setIsOpen(false); }} className='w-100 text-start border-0 bg-transparent dropdown-item-hover' style={{ borderRadius: 9999, padding: '6px 12px', fontSize, transition: 'all 0.2s ease', backgroundColor: isSelected ? 'rgba(13,110,253,0.1)' : 'transparent', color: '#212529' }}>
                                <div className='d-flex align-items-center justify-content-between'>
                                    <div className='d-flex align-items-center gap-2'>
                                        {option.color && dot && (
                                            <div style={{ backgroundColor: option.color, width: 8, height: 8, borderRadius: '50%' }}></div>
                                        )}
                                        <span>{option.label}</span>
                                    </div>
                                    {isSelected && <Check size={14} className='text-primary' />}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

// CSS Animation + Hover Effect
const style = document.createElement('style');
style.innerHTML = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(-3px); }
        to { opacity: 1; transform: translateY(0); }
    }
    .rotate-180 { transform: rotate(180deg); }

    .dropdown-item-hover:hover {
        background-color: rgba(13,110,253,0.08) !important; /* 💧 ไฮไลท์ฟ้าอ่อนตอน hover */
    }
`;
document.head.appendChild(style);
