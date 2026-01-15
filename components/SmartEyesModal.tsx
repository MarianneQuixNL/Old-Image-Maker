
import React, { useState } from 'react';
import { X, ChevronRight, Circle, Folder, FolderOpen, CheckSquare, Square, CheckCircle2, Eye } from 'lucide-react';
import { EYE_OPTIONS } from '../constants/eyeOptions';

interface SmartEyesModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (prompt: string) => void;
}

export const SmartEyesModal: React.FC<SmartEyesModalProps> = ({ isOpen, onClose, onConfirm }) => {
    const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
    const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
    const [selectedOptions, setSelectedOptions] = useState<Set<string>>(new Set());
    
    // Heterochromia State
    const [useHeterochromia, setUseHeterochromia] = useState(false);
    const [leftEyeColor, setLeftEyeColor] = useState("Blue");
    const [rightEyeColor, setRightEyeColor] = useState("Green");

    if (!isOpen) return null;

    const toggleExpand = (pathStr: string) => {
        setExpandedCategories(prev => {
            const isExpanding = !prev[pathStr];
            if (!isExpanding) return { ...prev, [pathStr]: false };

            const parentPath = pathStr.includes('::') ? pathStr.substring(0, pathStr.lastIndexOf('::')) : '';
            const nextState = { ...prev };
            Object.keys(nextState).forEach(key => {
                if (nextState[key]) {
                    const keyParent = key.includes('::') ? key.substring(0, key.lastIndexOf('::')) : '';
                    if (keyParent === parentPath && key !== pathStr) {
                        nextState[key] = false;
                    }
                }
            });
            nextState[pathStr] = true;
            return nextState;
        });
    };

    const handleSelectCategory = (path: string[]) => {
        setSelectedCategory(path);
    };

    const toggleOption = (option: string) => {
        const newSet = new Set(selectedOptions);
        if (newSet.has(option)) {
            newSet.delete(option);
        } else {
            newSet.add(option);
        }
        setSelectedOptions(newSet);
    };

    const handleApply = () => {
        let finalPrompt = "";
        
        if (useHeterochromia) {
            finalPrompt += `Heterochromia: Left eye ${leftEyeColor}, Right eye ${rightEyeColor}. `;
        }
        
        if (selectedOptions.size > 0) {
            const traits = Array.from(selectedOptions).join(', ');
            finalPrompt += `Eye Traits: ${traits}. `;
        }

        if (!finalPrompt.trim()) return;
        
        onConfirm(finalPrompt);
        onClose();
    };

    const renderTree = (nodes: any, path: string[] = []) => {
        const isLeaf = Array.isArray(nodes);
        
        return (
            <div className="pl-4 border-l border-gray-700 ml-2">
                {Object.entries(nodes).map(([key, value]) => {
                    const newPath = [...path, key];
                    const newPathStr = newPath.join('::');
                    const isNodeLeaf = Array.isArray(value);
                    const isSelected = selectedCategory.join('::') === newPathStr;
                    const isExpanded = expandedCategories[newPathStr];

                    return (
                        <div key={key}>
                            <div 
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm mb-1 transition-colors ${isSelected ? 'bg-cyan-900/40 text-cyan-300 font-bold' : 'hover:bg-gray-800 text-gray-300'}`}
                                onClick={() => {
                                    if (isNodeLeaf) handleSelectCategory(newPath);
                                    else toggleExpand(newPathStr);
                                }}
                            >
                                {isNodeLeaf ? <Circle className="w-2 h-2 text-cyan-400 fill-current" /> : (isExpanded ? <FolderOpen className="w-4 h-4 text-cyan-500" /> : <Folder className="w-4 h-4 text-gray-500" />)}
                                <span>{key}</span>
                                {!isNodeLeaf && <ChevronRight className={`w-3 h-3 ml-auto transition-transform ${isExpanded ? 'rotate-90' : ''}`} />}
                            </div>
                            {!isNodeLeaf && isExpanded && renderTree(value, newPath)}
                        </div>
                    );
                })}
            </div>
        );
    };

    const getOptions = () => {
        if (selectedCategory.length === 0) return null;
        let current: any = EYE_OPTIONS;
        for (const key of selectedCategory) {
            current = current[key];
        }
        return Array.isArray(current) ? current : null;
    };

    const options = getOptions();
    
    // Get simple color list for heterochromia dropdowns
    const basicColors = Object.keys(EYE_OPTIONS.Color);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-gray-950 rounded-xl shadow-2xl w-[95vw] h-[95vh] flex flex-col overflow-hidden relative border border-gray-800">
                <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900">
                    <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-100">
                        <Eye className="w-6 h-6 text-cyan-500"/> Smart Eyes
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-500"/>
                    </button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Left Sidebar: Tree + Heterochromia */}
                    <div className="w-80 border-r border-gray-800 bg-gray-900 overflow-y-auto p-4 flex flex-col gap-6">
                        
                        {/* Heterochromia Section */}
                        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                            <label className="flex items-center gap-2 cursor-pointer mb-3">
                                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${useHeterochromia ? 'bg-cyan-600 border-cyan-500' : 'bg-gray-700 border-gray-600'}`}>
                                    {useHeterochromia && <CheckCircle2 className="w-3 h-3 text-white" />}
                                </div>
                                <input type="checkbox" checked={useHeterochromia} onChange={(e) => setUseHeterochromia(e.target.checked)} className="hidden" />
                                <span className="text-sm font-bold text-gray-200">Heterochromia</span>
                            </label>
                            
                            {useHeterochromia && (
                                <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                                    <div>
                                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Left Eye Color</span>
                                        <select 
                                            value={leftEyeColor}
                                            onChange={(e) => setLeftEyeColor(e.target.value)}
                                            className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-xs text-white outline-none focus:border-cyan-500"
                                        >
                                            {basicColors.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Right Eye Color</span>
                                        <select 
                                            value={rightEyeColor}
                                            onChange={(e) => setRightEyeColor(e.target.value)}
                                            className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-xs text-white outline-none focus:border-cyan-500"
                                        >
                                            {basicColors.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Tree View */}
                        <div className="space-y-1 flex-1">
                            <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 px-2">Traits & Details</h3>
                            {renderTree(EYE_OPTIONS)}
                        </div>
                    </div>

                    {/* Main Content: Options Grid */}
                    <div className="flex-1 overflow-y-auto p-8 bg-gray-950 pb-24">
                        {options ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {(options as string[]).map((option: string) => {
                                    const isSelected = selectedOptions.has(option);
                                    return (
                                        <button
                                            key={option}
                                            onClick={() => toggleOption(option)}
                                            className={`p-5 rounded-xl border transition-all text-left group relative ${isSelected ? 'bg-cyan-900/30 border-cyan-500 shadow-md' : 'bg-gray-900 border-gray-800 hover:border-cyan-500/50 hover:bg-cyan-900/10'}`}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div className="pr-6">
                                                    <span className={`font-bold block mb-1 ${isSelected ? 'text-cyan-300' : 'text-gray-300 group-hover:text-cyan-300'}`}>{option.split('(')[0]}</span>
                                                    {option.includes('(') && <span className={`text-[10px] leading-tight block ${isSelected ? 'text-cyan-400' : 'text-gray-500 group-hover:text-gray-400'}`}>{option.match(/\(([^)]+)\)/)?.[1]}</span>}
                                                </div>
                                                <div className={`absolute top-5 right-5`}>
                                                    {isSelected ? <CheckSquare className="w-5 h-5 text-cyan-400" /> : <Square className="w-5 h-5 text-gray-700 group-hover:text-gray-600" />}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-gray-600">
                                <Eye className="w-16 h-16 mb-4 opacity-10" />
                                <p>Select Color, Shape, or Eyewear to see options</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-800 bg-gray-900 flex justify-between items-center">
                    <div className="text-sm text-gray-400">
                        <span className="font-bold text-white">{selectedOptions.size}</span> traits selected
                        {useHeterochromia && <span className="ml-2 text-cyan-400 font-bold">+ Heterochromia</span>}
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => { setSelectedOptions(new Set()); setUseHeterochromia(false); }}
                            className="px-4 py-2 text-gray-400 hover:text-white text-sm font-medium transition-colors"
                            disabled={selectedOptions.size === 0 && !useHeterochromia}
                        >
                            Clear Selection
                        </button>
                        <button 
                            onClick={handleApply}
                            disabled={selectedOptions.size === 0 && !useHeterochromia}
                            className="flex items-center gap-2 px-6 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold shadow-lg shadow-cyan-900/20 transition-all active:scale-95"
                        >
                            <CheckCircle2 className="w-4 h-4" /> Apply Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
