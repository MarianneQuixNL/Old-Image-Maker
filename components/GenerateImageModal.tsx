
import React, { useState, useMemo, useEffect } from 'react';
import { X, CheckCircle2, ChevronRight, Folder, FolderOpen, ImagePlus, User, Users, ChevronDown, CheckSquare, Square, Circle, Trash2, Swords, UserPlus } from 'lucide-react';
import { CLASS_HIERARCHY, SPECIES_HIERARCHY, LOCATION_HIERARCHY, ATMOSPHERE_HIERARCHY, INTERACTION_HIERARCHY } from '../constants/generationPresets';
import { jobService } from '../services/jobService';
import { AddPersonModal } from './AddPersonModal';
import { PartyMemberConfig } from '../types';

interface GenerateImageModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type Tab = 'Party' | 'Location' | 'Atmosphere' | 'Interaction';

export const GenerateImageModal: React.FC<GenerateImageModalProps> = ({ isOpen, onClose }) => {
    const [partyMembers, setPartyMembers] = useState<PartyMemberConfig[]>([]);
    
    const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
    const [selectedWeather, setSelectedWeather] = useState<string | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [selectedInteraction, setSelectedInteraction] = useState<string | null>(null);
    
    const [activeTab, setActiveTab] = useState<Tab>('Party');
    const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
    
    const [isAddPersonOpen, setIsAddPersonOpen] = useState(false);
    
    const [promptText, setPromptText] = useState(""); 
    const [negativePrompt, setNegativePrompt] = useState("");
    const [aspectRatio, setAspectRatio] = useState("16:9");
    const [photoStyle, setPhotoStyle] = useState("Cinematic");

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'Enter' && !e.shiftKey) {
                // Ignore Enter if focused on textarea (unless Ctrl+Enter maybe, but instruction just says Enter executes)
                // Actually, for multi-line inputs, Enter should be new line.
                // We will only execute if NOT in textarea, or if Ctrl+Enter
                if (e.target instanceof HTMLTextAreaElement) {
                    if (e.ctrlKey) handleGenerate();
                    return;
                }
                handleGenerate();
            }
        };
        if (isOpen) window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, partyMembers, selectedLocation, selectedWeather, selectedTime, selectedInteraction, promptText, negativePrompt, aspectRatio, photoStyle]);

    if (!isOpen) return null;

    const toggleExpand = (key: string) => {
        setExpandedNodes(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleAddPerson = (config: PartyMemberConfig) => {
        setPartyMembers([...partyMembers, config]);
    };

    const removePerson = (index: number) => {
        setPartyMembers(partyMembers.filter((_, i) => i !== index));
    };

    const selectLocation = (loc: string) => {
        setSelectedLocation(loc === selectedLocation ? null : loc);
    };

    const selectInteraction = (act: string) => {
        setSelectedInteraction(act === selectedInteraction ? null : act);
    };

    const selectAtmosphere = (val: string, type: 'Weather' | 'Time') => {
        if (type === 'Weather') setSelectedWeather(val === selectedWeather ? null : val);
        else setSelectedTime(val === selectedTime ? null : val);
    };

    const clearAll = () => {
        setPartyMembers([]);
        setSelectedLocation(null);
        setSelectedWeather(null);
        setSelectedTime(null);
        setSelectedInteraction(null);
        setPromptText("");
        setNegativePrompt("");
    };

    const constructPrompt = () => {
        const numPeople = Math.max(partyMembers.length, 1);
        
        let prompt = `A highly realistic, ${photoStyle.toLowerCase()} photograph (8k, highly detailed, dslr quality) of ${numPeople} person(s). `;
        
        if (selectedInteraction) prompt += `Action: ${selectedInteraction}. `;
        if (selectedLocation) prompt += `Location: ${selectedLocation}. `;
        if (selectedTime) prompt += `Time: ${selectedTime}. `;
        if (selectedWeather) prompt += `Weather: ${selectedWeather}. `;
        
        prompt += "\n\nCHARACTERS:\n";

        if (partyMembers.length === 0) {
             prompt += `Subject 1: A realistic Human Adventurer. `;
        } else {
            partyMembers.forEach((p, idx) => {
                prompt += `Subject ${idx + 1}: A ${p.wealth} ${p.gender} ${p.species} ${p.class}. `;
            });
        }

        if (promptText.trim()) {
            prompt += `\nAdditional Details: ${promptText}`;
        }

        return prompt;
    };

    const handleGenerate = () => {
        const finalPrompt = constructPrompt();
        jobService.generateNewImage(finalPrompt, negativePrompt || undefined, undefined, partyMembers.length > 0 ? partyMembers : undefined);
        onClose();
    };

    const renderTree = (nodes: any, path: string = '', type: Tab) => {
        return (
            <div className="pl-3 border-l border-gray-800 ml-1.5">
                {Object.entries(nodes).map(([key, value]) => {
                    const currentPath = path ? `${path}::${key}` : key;
                    
                    if (Array.isArray(value)) {
                        return (
                            <div key={key}>
                                <div 
                                    className="flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer text-xs mb-0.5 hover:bg-gray-800 text-gray-400 font-bold select-none"
                                    onClick={() => toggleExpand(currentPath)}
                                >
                                    {expandedNodes[currentPath] ? <FolderOpen className="w-3.5 h-3.5 text-violet-500" /> : <Folder className="w-3.5 h-3.5 text-gray-500" />}
                                    <span>{key}</span>
                                </div>
                                {expandedNodes[currentPath] && (
                                    <div className="pl-3 border-l border-gray-800 ml-1.5 grid grid-cols-1 gap-0.5">
                                        {value.map((item: string) => {
                                            let isSelected = false;
                                            let onClick = () => {};

                                            if (type === 'Location') {
                                                isSelected = selectedLocation === item;
                                                onClick = () => selectLocation(item);
                                            } else if (type === 'Interaction') {
                                                isSelected = selectedInteraction === item;
                                                onClick = () => selectInteraction(item);
                                            } else if (type === 'Atmosphere') {
                                                if (key === 'Weather' || path.includes('Weather')) {
                                                    isSelected = selectedWeather === item;
                                                    onClick = () => selectAtmosphere(item, 'Weather');
                                                } else {
                                                    isSelected = selectedTime === item;
                                                    onClick = () => selectAtmosphere(item, 'Time');
                                                }
                                            }

                                            return (
                                                <div 
                                                    key={item} 
                                                    onClick={onClick}
                                                    className={`flex items-center gap-2 px-2 py-1 rounded cursor-pointer text-xs transition-colors select-none ${isSelected ? 'bg-violet-900/40 text-violet-300 font-bold' : 'hover:bg-gray-800 text-gray-400'}`}
                                                >
                                                    {isSelected ? <Circle className="w-3.5 h-3.5 text-violet-500 fill-current" /> : <Circle className="w-3.5 h-3.5 text-gray-600" />}
                                                    <span>{item}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    }

                    return (
                        <div key={currentPath}>
                            <div 
                                className="flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer text-xs mb-0.5 hover:bg-gray-800 text-gray-400 group select-none"
                                onClick={() => toggleExpand(currentPath)}
                            >
                                {expandedNodes[currentPath] ? <FolderOpen className="w-3.5 h-3.5 text-violet-500" /> : <Folder className="w-3.5 h-3.5 text-gray-500" />}
                                <span className="font-bold text-gray-300">{key}</span>
                                <ChevronRight className={`w-3 h-3 ml-auto transition-transform ${expandedNodes[currentPath] ? 'rotate-90' : ''}`} />
                            </div>
                            {expandedNodes[currentPath] && renderTree(value, currentPath, type)}
                        </div>
                    );
                })}
            </div>
        );
    };

    const getCurrentTreeData = () => {
        switch (activeTab) {
            case 'Location': return LOCATION_HIERARCHY;
            case 'Atmosphere': return ATMOSPHERE_HIERARCHY;
            case 'Interaction': return INTERACTION_HIERARCHY;
            default: return {};
        }
    };

    return (
        <>
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm animate-in fade-in">
                <div className="bg-gray-950 rounded-xl shadow-2xl w-[95vw] h-[95vh] flex flex-col overflow-hidden border border-gray-800">
                    <div className="flex items-center justify-between p-4 border-b border-gray-800 bg-gray-900">
                        <div className="flex items-center gap-4">
                            <div className="p-2 bg-violet-600 rounded-lg shadow-lg">
                                <ImagePlus className="w-5 h-5 text-white"/>
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-gray-100 leading-tight">Realistic Photo Generator</h2>
                                <p className="text-[10px] text-gray-500 font-medium">Construct complex scenes using hierarchal options</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={clearAll} className="px-3 py-1.5 text-xs font-bold text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors border border-transparent hover:border-gray-700 flex items-center gap-1">
                                <Trash2 className="w-3 h-3" /> Clear All
                            </button>
                            <button onClick={onClose} className="p-1.5 hover:bg-gray-800 rounded-full transition-colors">
                                <X className="w-5 h-5 text-gray-500"/>
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-1 overflow-hidden">
                        <div className="w-[360px] border-r border-gray-800 flex flex-col bg-gray-950">
                            <div className="flex bg-gray-900 border-b border-gray-800 overflow-x-auto no-scrollbar">
                                {['Party', 'Interaction', 'Location', 'Atmosphere'].map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab as Tab)}
                                        className={`flex-1 py-2.5 px-3 text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap border-b-2 ${activeTab === tab ? 'border-violet-500 text-violet-400 bg-gray-850' : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-gray-900'}`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                            
                            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
                                {activeTab === 'Party' ? (
                                    <div className="p-2 space-y-2">
                                        <button 
                                            onClick={() => setIsAddPersonOpen(true)}
                                            className="w-full py-3 border-2 border-dashed border-gray-700 hover:border-green-500 rounded-lg text-gray-400 hover:text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                                        >
                                            <UserPlus className="w-4 h-4" /> Add Person
                                        </button>
                                        
                                        {partyMembers.length === 0 ? (
                                            <div className="text-center text-xs text-gray-600 py-4 italic">No characters added yet.</div>
                                        ) : (
                                            <div className="space-y-2 mt-2">
                                                {partyMembers.map((p, i) => (
                                                    <div key={i} className="bg-gray-900 border border-gray-700 rounded-lg p-3 flex justify-between items-center group">
                                                        <div className="text-xs">
                                                            <div className="font-bold text-white">{p.class}</div>
                                                            <div className="text-gray-400">{p.gender} • {p.species}</div>
                                                            <div className="text-[10px] text-amber-500 uppercase font-bold">{p.wealth}</div>
                                                        </div>
                                                        <button onClick={() => removePerson(i)} className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-900/20 rounded-md transition-colors"><Trash2 className="w-3 h-3" /></button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    renderTree(getCurrentTreeData(), '', activeTab)
                                )}
                            </div>
                            
                            <div className="p-3 border-t border-gray-800 bg-gray-900 text-[10px] text-gray-400 space-y-1 font-mono">
                                <div className="flex justify-between"><span>Characters:</span> <span className="text-white">{partyMembers.length}</span></div>
                                <div className="flex justify-between"><span>Action:</span> <span className="text-white truncate max-w-[150px] text-right">{selectedInteraction || '-'}</span></div>
                                <div className="flex justify-between"><span>Location:</span> <span className="text-white truncate max-w-[150px] text-right">{selectedLocation || '-'}</span></div>
                                <div className="flex justify-between"><span>Weather:</span> <span className="text-white truncate max-w-[150px] text-right">{selectedWeather || '-'}</span></div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 bg-gray-950 flex flex-col gap-5">
                            
                            <div className="bg-gray-900 p-3 rounded-lg border border-gray-800">
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Live Prompt Preview</label>
                                <div className="text-xs text-gray-300 font-mono bg-black p-3 rounded border border-gray-800 min-h-[80px] whitespace-pre-wrap leading-relaxed">
                                    {constructPrompt()}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-300 mb-1.5">Manual Adjustments / Extra Details</label>
                                <textarea 
                                    className="w-full h-20 bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none resize-none placeholder-gray-600 text-xs leading-relaxed"
                                    placeholder="E.g., holding a glowing sword, looking at camera, red scarf..."
                                    value={promptText}
                                    onChange={(e) => setPromptText(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1.5">Negative Prompt</label>
                                    <textarea 
                                        className="w-full h-20 bg-gray-900 border border-gray-700 rounded-lg p-3 text-gray-300 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none resize-none placeholder-gray-600 text-xs leading-relaxed"
                                        placeholder="blur, low quality, distortion..."
                                        value={negativePrompt}
                                        onChange={(e) => setNegativePrompt(e.target.value)}
                                    />
                                </div>
                                
                                <div className="flex flex-col gap-3">
                                    <div className="bg-gray-900 p-3 rounded-lg border border-gray-800 space-y-3">
                                        <div className="flex justify-between gap-3">
                                            <div className="flex-1">
                                                <span className="text-[10px] text-gray-400 block mb-1 font-bold uppercase">Aspect Ratio</span>
                                                <select 
                                                    value={aspectRatio}
                                                    onChange={(e) => setAspectRatio(e.target.value)}
                                                    className="w-full bg-gray-900 border border-gray-700 rounded-md px-2 py-1.5 text-xs text-white"
                                                >
                                                    <option value="16:9">16:9 (Landscape)</option>
                                                    <option value="9:16">9:16 (Portrait)</option>
                                                    <option value="1:1">1:1 (Square)</option>
                                                    <option value="4:3">4:3 (Standard)</option>
                                                    <option value="21:9">21:9 (Cinematic)</option>
                                                </select>
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-[10px] text-gray-400 block mb-1 font-bold uppercase">Photo Style</span>
                                                <select 
                                                    value={photoStyle}
                                                    onChange={(e) => setPhotoStyle(e.target.value)}
                                                    className="w-full bg-gray-900 border border-gray-700 rounded-md px-2 py-1.5 text-xs text-white"
                                                >
                                                    <option value="Cinematic">Cinematic</option>
                                                    <option value="Portrait">Portrait</option>
                                                    <option value="Candid">Candid</option>
                                                    <option value="Macro">Macro</option>
                                                    <option value="Wide Angle">Wide Angle</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-auto pt-4 border-t border-gray-800 flex justify-between items-center">
                                <div className="text-xs text-gray-500">
                                    Generating <span className="text-white font-bold">{Math.max(partyMembers.length, 1)}</span> distinct subjects.
                                </div>
                                <button 
                                    onClick={handleGenerate}
                                    className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-bold shadow-lg shadow-violet-900/20 transition-all active:scale-95 text-sm"
                                >
                                    <ImagePlus className="w-5 h-5" /> Generate Photo
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <AddPersonModal 
                isOpen={isAddPersonOpen}
                onClose={() => setIsAddPersonOpen(false)}
                onConfirm={handleAddPerson}
            />
        </>
    );
};
