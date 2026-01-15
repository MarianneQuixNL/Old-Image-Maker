
import React, { useState, useEffect } from 'react';
import { X, Footprints, CheckCircle2, Gem } from 'lucide-react';

interface SmartShoesModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (shoeStyle: string, decorations: string, ankletType: string, ankletThickness: string) => void;
}

export const SmartShoesModal: React.FC<SmartShoesModalProps> = ({ isOpen, onClose, onConfirm }) => {
    const [shoeStyle, setShoeStyle] = useState("Barefoot");
    const [decorations, setDecorations] = useState("None");
    const [ankletType, setAnkletType] = useState("None");
    const [ankletThickness, setAnkletThickness] = useState("Thin");

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'Enter') handleConfirm();
        };
        if (isOpen) window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, shoeStyle, decorations, ankletType, ankletThickness]);

    if (!isOpen) return null;

    const shoeStyles = [
        "Barefoot", "Sandals (Gladiator)", "Sandals (Strappy)", "High Heels", "Stilettos", 
        "Boots (Combat)", "Boots (Knee High)", "Sneakers", "Ballet Flats", "Platform Shoes",
        "Wraps (Cloth)", "Wraps (Leather)", "Jeweled Sandals"
    ];

    const decorationOptions = [
        "None", "Toe Rings", "Foot Chains", "Henna Tattoos", "Ribbon Wraps", "Leather Cords", "Gold Coins"
    ];

    const ankletTypes = [
        "None", "Gold Chain", "Silver Chain", "Leather Strap", "Beaded", "Rope/Cord", "Shackles/Cuffs", "Vines/Leaves"
    ];

    const handleConfirm = () => {
        onConfirm(shoeStyle, decorations, ankletType, ankletThickness);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-gray-950 rounded-2xl shadow-2xl w-[95vw] h-[95vh] overflow-hidden border border-gray-800 flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900 shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-600/20 rounded-xl shadow-lg border border-amber-600/50">
                            <Footprints className="w-6 h-6 text-amber-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white tracking-tight">Smart Shoes</h2>
                            <p className="text-xs text-gray-500">Footwear, Barefoot Styles & Adornments</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-500 hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-8 space-y-8 bg-gray-950 overflow-y-auto flex-1">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block">Footwear Style</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {shoeStyles.map(style => (
                                <button
                                    key={style}
                                    onClick={() => setShoeStyle(style)}
                                    className={`px-3 py-4 rounded-xl border text-sm font-bold transition-all text-center ${shoeStyle === style ? 'bg-amber-900/30 border-amber-500 text-amber-200' : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-600'}`}
                                >
                                    {style}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block flex items-center gap-2">
                                <Gem className="w-3 h-3" /> Decorations
                            </label>
                            <select 
                                value={decorations}
                                onChange={(e) => setDecorations(e.target.value)}
                                className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 outline-none"
                            >
                                {decorationOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block">Anklets</label>
                            <select 
                                value={ankletType}
                                onChange={(e) => setAnkletType(e.target.value)}
                                className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-amber-500 outline-none"
                            >
                                {ankletTypes.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                        </div>
                    </div>

                    {ankletType !== "None" && (
                        <div className="animate-in fade-in slide-in-from-top-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block">Anklet Thickness</label>
                            <div className="flex gap-2">
                                {["Thin", "Medium", "Thick", "Heavy/Chunky"].map(t => (
                                    <button
                                        key={t}
                                        onClick={() => setAnkletThickness(t)}
                                        className={`flex-1 py-3 rounded-lg border text-sm font-bold transition-all ${ankletThickness === t ? 'bg-amber-900/30 border-amber-500 text-amber-200' : 'bg-gray-900 border-gray-800 text-gray-500 hover:text-white'}`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-gray-800 bg-gray-900 flex justify-end shrink-0">
                    <button 
                        onClick={handleConfirm}
                        className="flex items-center gap-2 px-8 py-4 bg-amber-700 hover:bg-amber-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-amber-900/20 transition-all active:scale-95"
                    >
                        <CheckCircle2 className="w-5 h-5" /> Update Footwear
                    </button>
                </div>
            </div>
        </div>
    );
};
