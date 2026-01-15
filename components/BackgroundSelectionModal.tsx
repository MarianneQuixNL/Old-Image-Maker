
import React, { useState, useMemo } from 'react';
import { X, Image as ImageIcon, ChevronRight, Circle, Folder, FolderOpen, Upload, Layers } from 'lucide-react';
import { BACKGROUND_CATEGORIES } from '../constants/backgroundOptions';
import { HistoryItem } from '../types';

interface BackgroundSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectBackground: (background: string, isUpload: boolean, uploadId?: string) => void;
    history: HistoryItem[];
}

export const BackgroundSelectionModal: React.FC<BackgroundSelectionModalProps> = ({ isOpen, onClose, onSelectBackground, history }) => {
    const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
    const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

    // Filter uploaded images that are classified as backgrounds (no people)
    const uploadedBackgrounds = useMemo(() => {
        return history.filter(item => item.isBackground && item.url);
    }, [history]);

    if (!isOpen) return null;

    const toggleExpand = (pathStr: string) => {
        setExpandedCategories(prev => {
            const isExpanding = !prev[pathStr];
            if (!isExpanding) return { ...prev, [pathStr]: false };

            // Accordion logic: Close siblings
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

    const renderUploadedSection = () => {
        const isSelected = selectedCategory[0] === 'Uploaded Backgrounds';
        return (
            <div className="mb-2">
                <div 
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm mb-1 transition-colors ${isSelected ? 'bg-green-900/40 text-green-300 font-bold' : 'hover:bg-gray-800 text-gray-300'}`}
                    onClick={() => handleSelectCategory(['Uploaded Backgrounds'])}
                >
                    <Upload className="w-4 h-4 text-green-500" />
                    <span>Uploaded Backgrounds</span>
                    <span className="ml-auto text-xs bg-green-900 text-green-300 px-2 py-0.5 rounded-full border border-green-800">{uploadedBackgrounds.length}</span>
                </div>
            </div>
        );
    };

    const getOptions = () => {
        if (selectedCategory.length === 0) return null;
        if (selectedCategory[0] === 'Uploaded Backgrounds') return 'UPLOADED';

        let current: any = BACKGROUND_CATEGORIES;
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
                        <ImageIcon className="w-6 h-6 text-violet-500"/> Select Background
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-500"/>
                    </button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar */}
                    <div className="w-1/3 border-r border-gray-800 overflow-y-auto p-4 bg-gray-900">
                        <div className="space-y-1">
                            {renderUploadedSection()}
                            <div className="h-px bg-gray-800 my-2 mx-2"></div>
                            {renderTree(BACKGROUND_CATEGORIES)}
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 overflow-y-auto p-8 bg-gray-950 pb-24">
                        {options === 'UPLOADED' ? (
                            uploadedBackgrounds.length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {uploadedBackgrounds.map((bg) => (
                                        <div 
                                            key={bg.id}
                                            onClick={() => { onSelectBackground(bg.title, true, bg.id); onClose(); }}
                                            className="group cursor-pointer rounded-lg overflow-hidden border border-gray-700 hover:border-green-500 hover:shadow-lg transition-all relative aspect-video bg-gray-900"
                                        >
                                            <img src={bg.url} alt={bg.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100" />
                                            <div className="absolute bottom-0 left-0 right-0 bg-black/80 text-white p-2 text-xs truncate">
                                                {bg.title}
                                            </div>
                                            <div className="absolute inset-0 flex items-center justify-center bg-green-500/20 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Layers className="w-8 h-8 text-white drop-shadow-lg" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-gray-600">
                                    <Upload className="w-16 h-16 mb-4 opacity-10" />
                                    <p>No uploaded images without people found.</p>
                                    <p className="text-xs mt-2 text-gray-500">Upload images containing only scenery to use them here.</p>
                                </div>
                            )
                        ) : options ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {(options as string[]).map((option: string) => (
                                    <button
                                        key={option}
                                        onClick={() => { onSelectBackground(option, false); onClose(); }}
                                        className="p-4 rounded-xl border border-gray-800 hover:border-violet-500 hover:bg-violet-900/20 hover:shadow-md transition-all text-left group bg-gray-900"
                                    >
                                        <span className="font-bold text-gray-300 group-hover:text-violet-300">{option}</span>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-gray-600">
                                <ImageIcon className="w-16 h-16 mb-4 opacity-10" />
                                <p>Select a background category from the sidebar</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
