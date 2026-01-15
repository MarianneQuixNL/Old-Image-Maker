
import React, { useState, useRef, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Download, Maximize } from 'lucide-react';

interface LightboxModalProps {
    imageUrl: string;
    title: string;
    onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({ imageUrl, title, onClose }) => {
    const [zoom, setZoom] = useState(1.0); // 1.0 = Fit to screen
    const [naturalSize, setNaturalSize] = useState<{ w: number, h: number } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleZoom = (delta: number) => {
        setZoom(prev => Math.max(0.1, Math.min(prev + delta, 5.0)));
    };

    const handleReset = () => {
        setZoom(1.0);
    };

    const handleWheel = (e: WheelEvent) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            handleZoom(delta);
        }
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = title.endsWith('.png') || title.endsWith('.jpg') ? title : `${title}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Load natural size to calculate aspect ratios if needed, though CSS works well
    const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const img = e.currentTarget;
        setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    };

    useEffect(() => {
        const container = containerRef.current;
        if (container) {
            container.addEventListener('wheel', handleWheel, { passive: false });
        }
        return () => {
            if (container) {
                container.removeEventListener('wheel', handleWheel);
            }
        };
    }, []);

    // Close on escape
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    // Calculate dimensions
    // We want Scale 1.0 to fit within 90vw/90vh (Fit to Screen)
    // We want Scale > 1.0 to expand beyond that.
    // Native scrollbars appear when dimensions exceed 100vw/100vh.
    
    const imageStyle: React.CSSProperties = {
        // If zoom is 1, restrict max size to viewport minus padding.
        // If zoom > 1, allow growth (remove max restrictions) and scale up base size.
        maxWidth: zoom <= 1 ? '90vw' : 'none',
        maxHeight: zoom <= 1 ? '90vh' : 'none',
        
        // When zooming in, we multiply the "Fit" size. 
        // Since we don't know the exact "Fit" pixel size easily without JS math,
        // we can use a trick: Set base size to 90vh/90vw and scale transform? 
        // No, transform hides scrollbars.
        
        // Simple logic:
        // Width/Height is naturally auto.
        // We apply a scale factor to the *natural* size if available, or style hacks.
    };

    // Better approach for native scrollbars:
    // If we know natural size, we can set width explicitly.
    let displayWidth: number | undefined;
    let displayHeight: number | undefined;

    if (naturalSize) {
        // Calculate "Fit" dimensions
        const viewportW = window.innerWidth * 0.9;
        const viewportH = window.innerHeight * 0.9;
        const ratio = naturalSize.w / naturalSize.h;
        
        let fitW = naturalSize.w;
        let fitH = naturalSize.h;

        if (fitW > viewportW) {
            fitW = viewportW;
            fitH = fitW / ratio;
        }
        if (fitH > viewportH) {
            fitH = viewportH;
            fitW = fitH * ratio;
        }

        displayWidth = fitW * zoom;
        displayHeight = fitH * zoom;
    }

    return (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-2xl animate-in fade-in duration-300">
            {/* Header / Controls */}
            <div className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between z-[210] bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
                <div className="pointer-events-auto">
                    <h2 className="text-xl font-black text-white uppercase tracking-tighter shadow-black drop-shadow-md">{title}</h2>
                    <p className="text-xs text-gray-400 font-mono mt-1">Scale: {(zoom * 100).toFixed(0)}%</p>
                </div>
                <div className="flex items-center gap-4 pointer-events-auto">
                    <div className="flex bg-gray-900/80 backdrop-blur rounded-xl border border-gray-800 p-1 shadow-2xl">
                        <button onClick={() => handleZoom(0.25)} className="p-2.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-all active:scale-90" title="Zoom In"><ZoomIn className="w-5 h-5" /></button>
                        <button onClick={() => handleZoom(-0.25)} className="p-2.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-all active:scale-90" title="Zoom Out"><ZoomOut className="w-5 h-5" /></button>
                        <div className="w-px bg-gray-800 mx-1" />
                        <button onClick={handleReset} className="p-2.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-all active:scale-90" title="Reset View"><RotateCcw className="w-5 h-5" /></button>
                    </div>
                    
                    <button onClick={handleDownload} className="p-3 bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white rounded-xl border border-gray-700 transition-all group active:scale-90" title="Download">
                        <Download className="w-6 h-6" />
                    </button>

                    <button onClick={onClose} className="p-3 bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white rounded-xl border border-red-500/30 transition-all group active:scale-90" title="Close Lightbox">
                        <X className="w-6 h-6" />
                    </button>
                </div>
            </div>

            {/* Scrollable Viewport */}
            <div 
                ref={containerRef}
                className="absolute inset-0 overflow-auto bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat flex"
                // Using flex here with margin:auto on child allows centering + scrolling
            >
                <div className="m-auto p-20 min-w-min min-h-min flex items-center justify-center">
                    <img 
                        src={imageUrl} 
                        alt={title} 
                        onLoad={onImageLoad}
                        style={{
                            width: displayWidth ? `${displayWidth}px` : 'auto',
                            height: displayHeight ? `${displayHeight}px` : 'auto',
                            maxWidth: displayWidth ? 'none' : '90vw',
                            maxHeight: displayHeight ? 'none' : '90vh',
                        }}
                        className="shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm transition-all duration-200 ease-out"
                        draggable={false}
                    />
                </div>
            </div>

            {/* Legend Overlay */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 px-8 py-3 bg-black/60 backdrop-blur-xl border border-white/10 rounded-full text-[10px] font-black text-white/40 uppercase tracking-[0.3em] pointer-events-none z-[210]">
                <div className="flex items-center gap-2"><Maximize className="w-3 h-3" /> Scroll to Zoom</div>
                <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
                <div className="flex items-center gap-2">Use Bars to Pan</div>
            </div>
        </div>
    );
};
