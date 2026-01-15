
import React, { useState, useEffect } from 'react';
import { X, Lock, CheckCircle2, CheckSquare, Square, Link } from 'lucide-react';

interface SmartChainsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (material: string, bodyParts: string[]) => void;
}

export const SmartChainsModal: React.FC<SmartChainsModalProps> = ({ isOpen, onClose, onConfirm }) => {
    const [material, setMaterial] = useState("Steel Chains");
    const [selectedParts, setSelectedParts] = useState<Set<string>>(new Set());

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'Enter' && selectedParts.size > 0) handleConfirm();
        };
        if (isOpen) window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, selectedParts, material]);

    if (!isOpen) return null;

    const materials = [
        "Steel Chains (Heavy)", "Rusty Chains", "Iron Manacles", "Shibari Rope (Hemp)", "Silk Ribbons",
        "Leather Straps", "Energy Shackles (Sci-Fi)", "Vines/Roots", "Barbed Wire", "Wooden Stocks"
    ];

    const bodyParts = [
        { id: "Neck", label: "Neck (Collar)" },
        { id: "Wrists", label: "Wrists/Hands" },
        { id: "Ankles", label: "Ankles/Feet" },
        { id: "Torso", label: "Torso/Chest" },
        { id: "Thighs", label: "Thighs/Legs" },
        { id: "Arms", label: "Upper Arms" }
    ];

    const togglePart = (part: string) => {
        const next = new Set(selectedParts);
        if (next.has(part)) next.delete(part);
        else next.add(part);
        setSelectedParts(next);
    };

    const handleConfirm = () => {
        if (selectedParts.size === 0) return;
        onConfirm(material, Array.from(selectedParts));
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-gray-950 rounded-2xl shadow-2xl w-[95vw] h-[95vh] overflow-hidden border border-gray-800 flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900 shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-zinc-800 rounded-xl shadow-lg border border-zinc-600">
                            <Lock className="w-6 h-6 text-zinc-300" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white tracking-tight">Smart Restraints</h2>
                            <p className="text-xs text-gray-500">Apply chains, ropes, or bonds</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-500 hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-8 space-y-8 bg-gray-950 flex-1 overflow-y-auto">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block flex items-center gap-2">
                            <Link className="w-4 h-4 text-zinc-500" /> Material / Type
                        </label>
                        <select 
                            value={material}
                            onChange={(e) => setMaterial(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white focus:border-zinc-500 outline-none"
                        >
                            {materials.map(mat => <option key={mat} value={mat}>{mat}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block">Constraint Locations</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {bodyParts.map(part => {
                                const isSelected = selectedParts.has(part.id);
                                return (
                                    <button
                                        key={part.id}
                                        onClick={() => togglePart(part.id)}
                                        className={`flex items-center justify-between p-5 rounded-xl border transition-all ${isSelected ? 'bg-zinc-800 border-zinc-500 text-white' : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-600'}`}
                                    >
                                        <span className="text-sm font-bold">{part.label}</span>
                                        {isSelected ? <CheckSquare className="w-5 h-5 text-zinc-400" /> : <Square className="w-5 h-5 text-gray-700" />}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-800 bg-gray-900 flex justify-end shrink-0">
                    <button 
                        onClick={handleConfirm}
                        disabled={selectedParts.size === 0}
                        className="flex items-center gap-2 px-8 py-4 bg-zinc-700 hover:bg-zinc-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm shadow-xl transition-all active:scale-95"
                    >
                        <CheckCircle2 className="w-5 h-5" /> Apply Restraints
                    </button>
                </div>
            </div>
        </div>
    );
};
