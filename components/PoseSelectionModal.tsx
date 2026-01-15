
import React, { useState } from 'react';
import { X, UserCheck, ChevronRight, Circle, Folder, FolderOpen, Image as ImageIcon } from 'lucide-react';
import { POSE_CATEGORIES } from '../constants/poseOptions';

interface PoseSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectPose: (pose: string, keepBackground: boolean) => void;
}

export const PoseSelectionModal: React.FC<PoseSelectionModalProps> = ({ isOpen, onClose, onSelectPose }) => {
    const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
    const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
    const [keepBackground, setKeepBackground] = useState(false);

    if (!isOpen) return null;

    const toggleExpand = (pathStr: string) => {
        setExpandedCategories(prev => {
            const isExpanding = !prev[pathStr];
            
            if (!isExpanding) {
                // Just closing this one
                return { ...prev, [pathStr]: false };
            }

            // Expanding: Close siblings to create accordion effect
            const parentPath = pathStr.includes('::') 
                ? pathStr.substring(0, pathStr.lastIndexOf('::')) 
                : '';
                
            const nextState = { ...prev };
            
            // Close other paths that have the same parent
            Object.keys(nextState).forEach(key => {
                if (nextState[key]) {
                    const keyParent = key.includes('::') 
                        ? key.substring(0, key.lastIndexOf('::')) 
                        : '';
                    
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

    const renderTree = (nodes: any, path: string[] = []) => {
        const isLeaf = Array.isArray(nodes);
        
        if (isLeaf) return null; // Leaf nodes (arrays) are rendered in the main area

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
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm mb-1 transition-colors ${isSelected ? 'bg-violet-900/40 text-violet-300 font-bold' : 'hover:bg-gray-800 text-gray-300'}`}
                                onClick={() => {
                                    if (isNodeLeaf) handleSelectCategory(newPath);
                                    else toggleExpand(newPathStr);
                                }}
                            >
                                {isNodeLeaf ? <Circle className="w-2 h-2 text-violet-400 fill-current" /> : (isExpanded ? <FolderOpen className="w-4 h-4 text-violet-500" /> : <Folder className="w-4 h-4 text-gray-500" />)}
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
        let current: any = POSE_CATEGORIES;
        for (const key of selectedCategory) {
            current = current[key];
        }
        return Array.isArray(current) ? current : null;
    };

    const options = getOptions();

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-gray-950 rounded-xl shadow-2xl w-[95vw] h-[95vh] flex flex-col overflow-hidden relative border border-gray-800">
                <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900">
                    <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-100">
                        <UserCheck className="w-6 h-6 text-violet-500"/> Select Pose
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-500"/>
                    </button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar */}
                    <div className="w-1/3 border-r border-gray-800 overflow-y-auto p-4 bg-gray-900">
                        <div className="space-y-1">
                            {renderTree(POSE_CATEGORIES)}
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 overflow-y-auto p-8 bg-gray-950 pb-24">
                        {options ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {options.map((option: string) => (
                                    <button
                                        key={option}
                                        onClick={() => { onSelectPose(option, keepBackground); onClose(); }}
                                        className="p-4 rounded-xl border border-gray-800 hover:border-violet-500 hover:bg-violet-900/20 hover:shadow-md transition-all text-left group bg-gray-900"
                                    >
                                        <span className="font-bold text-gray-300 group-hover:text-violet-300">{option}</span>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-gray-600">
                                <UserCheck className="w-16 h-16 mb-4 opacity-10" />
                                <p>Select a pose category from the sidebar</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer with Checkbox */}
                <div className="absolute bottom-0 right-0 left-1/3 bg-gray-900 border-t border-gray-800 p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 cursor-pointer select-none group">
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${keepBackground ? 'bg-violet-600 border-violet-600' : 'bg-gray-800 border-gray-600 group-hover:border-violet-400'}`}>
                                {keepBackground && <ImageIcon className="w-3 h-3 text-white" />}
                            </div>
                            <input 
                                type="checkbox" 
                                checked={keepBackground} 
                                onChange={(e) => setKeepBackground(e.target.checked)} 
                                className="hidden" 
                            />
                            <span className="text-sm font-bold text-gray-200">Keep Background</span>
                        </label>
                        <p className="text-xs text-gray-500">
                            {keepBackground ? "Background will be adapted." : "Background will be removed (Transparent PNG)."}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
