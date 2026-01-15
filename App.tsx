

import React, { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } from 'react';
import { 
    Layout, Upload, Settings, AlertTriangle, AlertCircle, Terminal, 
    Image as ImageIcon, HelpCircle, Key, ShieldCheck, Shirt, UserCheck, RotateCw, Layers as LayersIcon, 
    BoxSelect, Maximize2, Pencil, User, Fingerprint, Columns, Camera, BookOpen, BookOpenCheck, 
    Video, LayoutTemplate, Book, Cloud, Eraser, Eye, Palette, Sun, Scissors, UserPlus, Smile, FolderInput, ScanFace, Loader2, CheckCircle2, Circle,
    FileText, ImagePlus, Ghost, Link, Footprints, Sword, Trees, Sparkles, FlipHorizontal, Download, ChevronDown, Gamepad2, Heart, Ratio, UserMinus, Droplets
} from 'lucide-react';
import { jobService, getMainPersonName } from './services/jobService';
import { HistoryItem, Job, JobType, JobStatus, Person, PartyMemberConfig } from './types';
import { PROMPTS } from './constants/prompts';
import { SKIN_OPTIONS } from './constants/skinOptions';
import { BODY_SHAPE_CATEGORIES } from './constants/bodyShapeOptions';
import { CONTRAST_CATEGORIES } from './constants/contrastOptions';
import { PORTRAIT_EXPRESSIONS } from './constants/portraitOptions';
import { STYLE_OPTIONS } from './constants/transformationOptions';

import { Header, MenuItemDef } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { StatusBar } from './components/StatusBar';
import { CharacterSheetView } from './components/CharacterSheetView';
import { JobDetailsModal } from './components/JobDetailsModal';
import { ConfigurationModal } from './components/ConfigurationModal';
import { ConsoleModal } from './components/ConsoleModal';
import { CombineImagesModal } from './components/CombineImagesModal';
import { PoseSelectionModal } from './components/PoseSelectionModal';
import { RotationModal } from './components/RotationModal';
import { BackgroundSelectionModal } from './components/BackgroundSelectionModal';
import { ClothingSelectionModal } from './components/ClothingSelectionModal';
import { SmartClothesModal } from './components/SmartClothesModal';
import { SpeciesSelectionModal } from './components/SpeciesSelectionModal';
import { PersonSelectionModal } from './components/PersonSelectionModal';
import { ExtractPersonsModal } from './components/ExtractPersonsModal';
import { ImageCropModal } from './components/ImageCropModal';
import { HairSelectionModal } from './components/HairSelectionModal';
import { LightingSelectionModal } from './components/LightingSelectionModal';
import { CustomPromptModal } from './components/CustomPromptModal';
import { AgeSelectionModal } from './components/AgeSelectionModal';
import { DrawModal } from './components/DrawModal';
import { TopicSelectionModal } from './components/TopicSelectionModal';
import { SmartEyesModal } from './components/SmartEyesModal';
import { SmartTransparencyModal } from './components/SmartTransparencyModal';
import { SmartDamageModal } from './components/SmartDamageModal';
import { SmartShoesModal } from './components/SmartShoesModal';
import { SmartChainsModal } from './components/SmartChainsModal';
import { SmartSelectionModal } from './components/SmartSelectionModal';
import { PortraitModal } from './components/PortraitModal';
import { ComicGenModal } from './components/ComicGenModal';
import { VideoGenerationModal } from './components/VideoGenerationModal';
import { GeneratePromptModal } from './components/GeneratePromptModal';
import { SmartPartnerModal } from './components/SmartPartnerModal';
import { SmartAspectRatioModal } from './components/SmartAspectRatioModal';
import { SmartFillModal } from './components/SmartFillModal';
import { SmartUndressModal } from './components/SmartUndressModal';
import { PromptResultModal } from './components/PromptResultModal';
import { LightboxModal } from './components/LightboxModal';
import { ConfirmationModal } from './components/ConfirmationModal';
import { ImageMarkerModal } from './components/ImageMarkerModal';
import { GenerateImageModal } from './components/GenerateImageModal';
import { MarkdownViewerModal } from './components/MarkdownViewerModal';
import { SectionEditorModal } from './components/SectionEditorModal';

export default function App() {
    const { jobs, history, isQueuePaused, freeTierMode, markdownEvent, promptResultEvent, autoRetry, autoAddToWorkspace, useSelected } = useSyncExternalStore(jobService.subscribe, jobService.getSnapshot);
    const [selectedImage, setSelectedImage] = useState<HistoryItem | null>(null);
    const [selectedJob, setSelectedJob] = useState<Job | null>(null);
    const [apiKeySet, setApiKeySet] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    
    // ... modal states ...
    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [isConsoleOpen, setIsConsoleOpen] = useState(false);
    const [isCombineOpen, setIsCombineOpen] = useState(false);
    const [isPoseOpen, setIsPoseOpen] = useState(false);
    const [isRotationOpen, setIsRotationOpen] = useState(false);
    const [isBgSelectOpen, setIsBgSelectOpen] = useState(false);
    const [isClothingSelectOpen, setIsClothingSelectOpen] = useState(false);
    const [isSmartClothesOpen, setIsSmartClothesOpen] = useState(false);
    const [isSpeciesSelectOpen, setIsSpeciesSelectOpen] = useState(false);
    const [isPersonSelectOpen, setIsPersonSelectOpen] = useState(false);
    const [isExtractModalOpen, setIsExtractModalOpen] = useState(false);
    const [isCropOpen, setIsCropOpen] = useState(false);
    const [lightboxData, setLightboxData] = useState<{url: string, title: string} | null>(null);
    const [isHairSelectOpen, setIsHairSelectOpen] = useState(false);
    const [isLightingSelectOpen, setIsLightingSelectOpen] = useState(false);
    const [isCustomPromptOpen, setIsCustomPromptOpen] = useState(false);
    const [isAgeSelectOpen, setIsAgeSelectOpen] = useState(false);
    const [isDrawModalOpen, setIsDrawModalOpen] = useState(false);
    const [isCloudBrowserOpen, setIsCloudBrowserOpen] = useState(false);
    const [confirmModal, setConfirmModal] = useState<{isOpen: boolean, title: string, message: string, onConfirm: () => void, confirmLabel?: string, isDanger?: boolean} | null>(null);
    const [isGenerateImageModalOpen, setIsGenerateImageModalOpen] = useState(false);
    const [isSmartEyesOpen, setIsSmartEyesOpen] = useState(false);
    const [isSmartTransparencyOpen, setIsSmartTransparencyOpen] = useState(false);
    const [isSmartDamageOpen, setIsSmartDamageOpen] = useState(false);
    const [isSmartShoesOpen, setIsSmartShoesOpen] = useState(false);
    const [isSmartChainsOpen, setIsSmartChainsOpen] = useState(false);
    const [isSmartBodyShapeOpen, setIsSmartBodyShapeOpen] = useState(false);
    const [isSmartSkinOpen, setIsSmartSkinOpen] = useState(false);
    const [isSmartContrastOpen, setIsSmartContrastOpen] = useState(false);
    const [isPortraitModalOpen, setIsPortraitModalOpen] = useState(false);
    const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
    const [isComicModalOpen, setIsComicModalOpen] = useState(false);
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
    const [isExpressionOpen, setIsExpressionOpen] = useState(false);
    const [isStyleOpen, setIsStyleOpen] = useState(false);
    const [isGeneratePromptModalOpen, setIsGeneratePromptModalOpen] = useState(false);
    const [isSmartPartnerOpen, setIsSmartPartnerOpen] = useState(false);
    const [isSmartAspectRatioOpen, setIsSmartAspectRatioOpen] = useState(false);
    const [isSmartFillOpen, setIsSmartFillOpen] = useState(false);
    const [isSmartUndressOpen, setIsSmartUndressOpen] = useState(false);
    const [editingSection, setEditingSection] = useState<{ title: string, key: keyof Person, data: any } | null>(null);
    const [reportContent, setReportContent] = useState<string | null>(null);
    const [reportTitle, setReportTitle] = useState("Report");
    const [selectedPersonIndex, setSelectedPersonIndex] = useState<number>(0);
    const [hoveredPersonIndex, setHoveredPersonIndex] = useState<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);
    const dragCounter = useRef(0);
    const [isDragging, setIsDragging] = useState(false);
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, job: Job } | null>(null);

    // ... useEffects and handlers ...
    const liveSelectedJob = useMemo(() => {
        if (!selectedJob) return null;
        return jobs.find(j => j.id === selectedJob.id) || selectedJob;
    }, [selectedJob, jobs]);

    const liveSelectedImage = useMemo(() => {
        if (!selectedImage) return null;
        return history.find(h => h.id === selectedImage.id) || selectedImage;
    }, [selectedImage, history]);

    useEffect(() => {
        if (liveSelectedImage?.peopleDetection?.people && liveSelectedImage.peopleDetection.people.length > 0) {
            let maxArea = -1;
            let maxIdx = 0;
            liveSelectedImage.peopleDetection.people.forEach((p, idx) => {
                if (p.box_2d && p.box_2d.length === 4) {
                    const w = p.box_2d[3] - p.box_2d[1];
                    const h = p.box_2d[2] - p.box_2d[0];
                    const area = w * h;
                    if (area > maxArea) {
                        maxArea = area;
                        maxIdx = idx;
                    }
                }
            });
            setSelectedPersonIndex(maxIdx);
        } else {
            setSelectedPersonIndex(0);
        }
    }, [liveSelectedImage?.id, liveSelectedImage?.peopleDetection?.count]);

    useEffect(() => { 
        const checkKey = async () => { 
            const win = window as any; 
            if (win.aistudio) { 
                const hasKey = await win.aistudio.hasSelectedApiKey(); 
                setApiKeySet(hasKey); 
            } 
        }; 
        checkKey(); 
    }, []);

    useEffect(() => { if (markdownEvent) { setReportContent(markdownEvent.content); setReportTitle(markdownEvent.title); jobService.clearMarkdownEvent(); } }, [markdownEvent]);
    
    // ... drag handlers ...
    const handleDragEnter = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); dragCounter.current += 1; if (e.dataTransfer.items && e.dataTransfer.items.length > 0) { setIsDragging(true); } }, []);
    const handleDragLeave = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); dragCounter.current -= 1; if (dragCounter.current === 0) { setIsDragging(false); } }, []);
    const handleDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); }, []);
    const handleDrop = useCallback((e: React.DragEvent) => { 
        e.preventDefault(); e.stopPropagation(); setIsDragging(false); dragCounter.current = 0; 
        const uri = e.dataTransfer.getData('text/uri-list');
        const text = e.dataTransfer.getData('text/plain');
        const url = uri || (text && text.startsWith('http') ? text : null);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) { 
            Array.from(e.dataTransfer.files).forEach((item: any) => { 
                const file = item as File;
                if (file.type && file.type.startsWith('image/')) { 
                    let origin = "Drag & Drop";
                    if (url && url.startsWith('http')) { try { const hostname = new URL(url).hostname; origin = `Web Drop (${hostname})`; } catch { origin = "Web Drop"; } }
                    jobService.addHistoryItem(file, origin); 
                } 
            }); 
            e.dataTransfer.clearData(); 
        } else if (url && (url.startsWith('http') || url.startsWith('https') || url.startsWith('data:'))) { jobService.handleWebImageDrop(url); }
    }, []);
    
    const handleApiKeySelect = async () => { 
        const win = window as any; 
        if (win.aistudio) { await win.aistudio.openSelectKey(); setApiKeySet(true); } 
    };
    
    useEffect(() => { const handleClick = () => setContextMenu(null); window.addEventListener('click', handleClick); return () => window.removeEventListener('click', handleClick); }, []);

    const handleImageMouseMove = useCallback((e: React.MouseEvent) => {
        if (!liveSelectedImage?.peopleDetection?.people || !imageContainerRef.current) return;
        const rect = imageContainerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const normX = (x / rect.width) * 1000;
        const normY = (y / rect.height) * 1000;
        let matchIndex = -1;
        let minArea = Infinity;
        liveSelectedImage.peopleDetection.people.forEach((p, idx) => {
            if (!p.box_2d || p.box_2d.length < 4) return;
            const [ymin, xmin, ymax, xmax] = p.box_2d;
            if (normX >= xmin && normX <= xmax && normY >= ymin && normY <= ymax) {
                const area = (xmax - xmin) * (ymax - ymin);
                if (area < minArea) { minArea = area; matchIndex = idx; }
            }
        });
        setHoveredPersonIndex(matchIndex !== -1 ? matchIndex : null);
    }, [liveSelectedImage]);

    const handleImageMouseLeave = useCallback(() => { setHoveredPersonIndex(null); }, []);
    const handleImageClick = useCallback((e: React.MouseEvent) => {
        if (hoveredPersonIndex !== null) { setSelectedPersonIndex(hoveredPersonIndex); e.stopPropagation(); } else if (liveSelectedImage) { setLightboxData({ url: liveSelectedImage.url, title: liveSelectedImage.title }); }
    }, [hoveredPersonIndex, liveSelectedImage]);

    const hasImage = !!liveSelectedImage;
    const executedJobs = useMemo(() => liveSelectedImage ? jobs.filter(j => j.imageId === liveSelectedImage.id && !j.hidden).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()) : [], [jobs, liveSelectedImage]);
    const activePersonIndex = hoveredPersonIndex !== null ? hoveredPersonIndex : selectedPersonIndex;
    const activePerson = liveSelectedImage?.peopleDetection?.people[activePersonIndex];
    const selectedPerson = liveSelectedImage?.peopleDetection?.people[selectedPersonIndex];
    const isActiveSelected = activePersonIndex === selectedPersonIndex;
    const isDetecting = useMemo(() => { if (!liveSelectedImage) return false; return jobs.some(j => j.imageId === liveSelectedImage.id && j.type === JobType.COUNT_PEOPLE && (j.status === JobStatus.RUNNING || j.status === JobStatus.WAITING)); }, [jobs, liveSelectedImage]);
    const hasCompletedImageJobs = useMemo(() => { return jobs.some(j => j.status === JobStatus.FINISHED && typeof j.result === 'string' && (j.result.startsWith('data:image') || j.result.startsWith('blob:'))); }, [jobs]);
    const statusStats = useMemo(() => { return { waiting: jobs.filter(j => j.status === JobStatus.WAITING).length, running: jobs.filter(j => j.status === JobStatus.RUNNING).length, finished: jobs.filter(j => j.status === JobStatus.FINISHED).length, failed: jobs.filter(j => j.status === JobStatus.FAILED).length }; }, [jobs]);
    const runningJob = useMemo(() => jobs.find(j => j.status === JobStatus.RUNNING), [jobs]);
    const runningImage = useMemo(() => runningJob ? history.find(h => h.id === runningJob.imageId) : null, [runningJob, history]);
    const runningJobFilename = useMemo(() => runningImage?.title || null, [runningImage]);
    const runningPersonName = useMemo(() => { if (!runningJob) return null; return getMainPersonName(runningImage); }, [runningJob, runningImage]);

    const handleClearStatus = (status: JobStatus) => { setConfirmModal({ isOpen: true, title: `Delete ${status} Jobs`, message: `Are you sure you want to delete all jobs with status '${status}'? This action will remove them from the history list across all images.`, confirmLabel: "Delete All", isDanger: true, onConfirm: () => jobService.deleteJobsByStatus(status) }); };
    const handleContextMenu = (e: React.MouseEvent, job: Job) => { e.preventDefault(); e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, job }); };
    const handleDownloadImage = () => { if (!liveSelectedImage) return; const link = document.createElement('a'); link.href = liveSelectedImage.url; link.download = liveSelectedImage.title || 'image'; document.body.appendChild(link); link.click(); document.body.removeChild(link); };

    const handleRepeatLastJob = (item: HistoryItem) => {
        setSelectedImage(item);
        const itemJobs = jobs.filter(j => j.imageId === item.id).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        const lastJob = itemJobs[0];
        if (!lastJob) return;
        // ... (switch case logic remains same, except createSmartCropJob calls might need context)
        switch(lastJob.type) {
            case JobType.SMART_POSE: setIsPoseOpen(true); break;
            case JobType.SMART_ROTATE: setIsRotationOpen(true); break;
            case JobType.SMART_BODYSHAPE: setIsSmartBodyShapeOpen(true); break;
            case JobType.CHANGE_AGE: setIsAgeSelectOpen(true); break;
            case JobType.CHANGE_SPECIES: setIsSpeciesSelectOpen(true); break;
            case JobType.SMART_SKIN: setIsSmartSkinOpen(true); break;
            case JobType.CHANGE_HAIR: setIsHairSelectOpen(true); break;
            case JobType.SMART_EYES: setIsSmartEyesOpen(true); break;
            case JobType.CHANGE_EXPRESSION: setIsExpressionOpen(true); break;
            case JobType.SMART_DAMAGE: setIsSmartDamageOpen(true); break;
            case JobType.SMART_CLOTHES: setIsSmartClothesOpen(true); break;
            case JobType.SMART_SHOES: setIsSmartShoesOpen(true); break;
            case JobType.SMART_CHAINS: setIsSmartChainsOpen(true); break;
            case JobType.SMART_TRANSPARENCY: setIsSmartTransparencyOpen(true); break;
            case JobType.CHANGE_BACKGROUND: setIsBgSelectOpen(true); break;
            case JobType.SMART_LIGHTING: setIsLightingSelectOpen(true); break;
            case JobType.SMART_CONTRAST: setIsSmartContrastOpen(true); break;
            case JobType.CHANGE_STYLE: setIsStyleOpen(true); break;
            case JobType.EXTRACT_PERSONS: setIsExtractModalOpen(true); break;
            case JobType.GENERATE_PORTRAIT: setIsPortraitModalOpen(true); break;
            case JobType.GENERATE_COMIC: setIsComicModalOpen(true); break;
            case JobType.GENERATE_VIDEO: setIsVideoModalOpen(true); break;
            case JobType.SMART_TOPIC: setIsTopicModalOpen(true); break;
            case JobType.CHANGE_CLOTHES: setIsClothingSelectOpen(true); break;
            case JobType.CUSTOM_PROMPT: setIsCustomPromptOpen(true); break;
            case JobType.SAVE_CROP: setIsCropOpen(true); break;
            case JobType.SMART_PARTNER: setIsSmartPartnerOpen(true); break;
            case JobType.SMART_ASPECT_RATIO: setIsSmartAspectRatioOpen(true); break;
            case JobType.SMART_UNDRESS: setIsSmartUndressOpen(true); break;
            case JobType.SMART_STRIP_POKER: jobService.createSmartStripPokerJob(item); break;
            case JobType.MAKE_DECENT: jobService.createMakeDecentJob(item); break;
            case JobType.CLEAR_AUDIENCE: jobService.createClearAudienceJob(item); break;
            case JobType.SMART_FILL: setIsSmartFillOpen(true); break;
            case JobType.SMART_CROP: 
                // Updated to use person index from last job if available or selected
                const idx = lastJob.metadata?.personIndex !== undefined ? lastJob.metadata.personIndex : selectedPersonIndex;
                jobService.createSmartCropJob(item, undefined, lastJob.metadata?.keepBackground, idx);
                break;
            case JobType.SMART_PHOTO: jobService.createSmartPhotoJob(item); break;
            case JobType.SMART_ENGRAVE: jobService.createSmartEngraveJob(item); break;
            case JobType.SMART_UPSCALE: jobService.createSmartUpscaleJob(item); break;
            case JobType.UPSCALE: jobService.createUpscaleJob(item); break;
            case JobType.SMART_TEXT_REMOVAL: jobService.createSmartTextRemovalJob(item); break;
            case JobType.SMART_MIRROR: jobService.createSmartMirrorJob(item); break;
            case JobType.GENERATE_PERSONA: jobService.runGeneratePersona(item); break;
            case JobType.COMBINE_CHARACTER_SHEET: jobService.createCharacterOverviewJob(item); break;
            case JobType.GENERATE_STORY: jobService.runGenerateStory(item); break;
            case JobType.GENERATE_TITLE: jobService.createTitleJob(item); break;
            case JobType.SAFETY_CHECK: jobService.runSafetyCheck(item); break;
            case JobType.DETECT_STYLE: jobService.runDetectStyle(item); break;
            case JobType.DESCRIBE_IMAGE: jobService.runDescribeImage(item); break;
            case JobType.FULL_VISION_ANALYSIS: jobService.runFullVisionAnalysis(item); break;
            default: break;
        }
    };

    const menuStructure: MenuItemDef[] = [
        {
            label: "File",
            submenu: [
                { label: "Open / Upload...", icon: Upload, action: () => fileInputRef.current?.click(), shortcut: "Ctrl+O" },
                { label: "Cloud Library", icon: Cloud, action: () => setIsCloudBrowserOpen(true) },
                { divider: true, label: "" },
                { label: "Download Image", icon: Download, action: handleDownloadImage, disabled: !hasImage, checked: liveSelectedImage?.downloaded },
                { label: "Generate Filename", icon: FileText, action: () => liveSelectedImage && jobService.runGenerateFilename(liveSelectedImage, true), disabled: !hasImage, tooltipDesc: PROMPTS.analysis.generateFilename, checked: liveSelectedImage?.filenameGenerated },
                { divider: true, label: "" },
                { label: "Settings", icon: Settings, action: () => setIsConfigOpen(true) },
                { label: "System Console", icon: Terminal, action: () => setIsConsoleOpen(true) },
                { divider: true, label: "" },
                { label: "Use selected", checked: useSelected, action: () => jobService.toggleUseSelected() },
                { label: "Auto-Retry Failures", checked: autoRetry, action: () => jobService.toggleAutoRetry() },
                { label: "Auto Add to Workspace", checked: autoAddToWorkspace, action: () => jobService.toggleAutoAddToWorkspace() },
            ]
        },
        {
            label: "Analysis",
            submenu: [
                { label: "Safety Check", icon: ShieldCheck, action: () => liveSelectedImage && jobService.runSafetyCheck(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.analysis.safetyCheckReport },
                { label: "Detect Style", icon: Eye, action: () => liveSelectedImage && jobService.runDetectStyle(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.analysis.detectStyle },
                { label: "Describe Image", icon: FileText, action: () => liveSelectedImage && jobService.runDescribeImage(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.analysis.describeImage },
                { label: "Full Vision Report", icon: ScanFace, action: () => liveSelectedImage && jobService.runFullVisionAnalysis(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.analysis.fullVisionAnalysis },
                { label: "Explain Failures", icon: AlertCircle, action: () => liveSelectedImage && jobService.runExplainFailures(liveSelectedImage), disabled: !hasImage, tooltipDesc: "Analyze failed jobs to understand why AI refused them" },
                { divider: true, label: "" },
                { label: "Generate Prompt", icon: Terminal, action: () => setIsGeneratePromptModalOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.analysis.universalPromptGenerator },
            ]
        },
        {
            label: "Smart Person",
            submenu: [
                { label: "Smart Partner", icon: Heart, action: () => setIsSmartPartnerOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartPartner },
                { divider: true, label: "" },
                { label: "Smart Pose", icon: UserCheck, action: () => setIsPoseOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartPose },
                { label: "Smart Rotate", icon: RotateCw, action: () => setIsRotationOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartRotation },
                { label: "Smart Body Shape", icon: User, action: () => setIsSmartBodyShapeOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartBodyShape },
                { label: "Smart Age", icon: UserPlus, action: () => setIsAgeSelectOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.changeAge },
                { label: "Smart Species", icon: ScanFace, action: () => setIsSpeciesSelectOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartSpecies },
                { label: "Smart Skin", icon: Fingerprint, action: () => setIsSmartSkinOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartSkin },
                { label: "Smart Hair", icon: Scissors, action: () => setIsHairSelectOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartHair },
                { label: "Smart Eyes", icon: Eye, action: () => setIsSmartEyesOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartEyes },
                { label: "Smart Expression", icon: Smile, action: () => setIsExpressionOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.changeExpression },
                { divider: true, label: "" },
                { label: "Smart Strip", icon: Ghost, action: () => liveSelectedImage && jobService.createSmartStripJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: "Remove one random piece of clothing" },
                { label: "Smart Strip Poker", icon: Gamepad2, action: () => liveSelectedImage && jobService.createSmartStripPokerJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: "Generate a losing streak sequence" },
                { label: "Smart Damage", icon: Sword, action: () => setIsSmartDamageOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartDamage },
                { label: "Make Decent", icon: ShieldCheck, action: () => liveSelectedImage && jobService.createMakeDecentJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.editing.makeDecent },
                { divider: true, label: "" },
                // Pass selectedPersonIndex to these jobs
                { label: "Smart Crop (Full Body, White BG)", icon: Maximize2, action: () => liveSelectedImage && jobService.createSmartCropJob(liveSelectedImage, undefined, false, selectedPersonIndex), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartCrop },
                { label: "Smart Crop (Full Body, Keep BG)", icon: Maximize2, action: () => liveSelectedImage && jobService.createSmartCropJob(liveSelectedImage, undefined, true, selectedPersonIndex), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartCrop },
            ]
        },
        // ... (other menus unchanged)
        {
            label: "Smart Clothes",
            submenu: [
                { label: "Smart Wardrobe", icon: Shirt, action: () => setIsSmartClothesOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartClothes },
                { label: "Smart Shoes", icon: Footprints, action: () => setIsSmartShoesOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartShoes },
                { label: "Smart Chains", icon: Link, action: () => setIsSmartChainsOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartChains },
                { label: "Smart Transparency", icon: LayersIcon, action: () => setIsSmartTransparencyOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartTransparency },
                { label: "Smart Undress", icon: Ghost, action: () => setIsSmartUndressOpen(true), disabled: !hasImage, tooltipDesc: "Remove clothes and pile them up" },
            ]
        },
        {
            label: "Smart Image",
            submenu: [
                { label: "Smart Aspect Ratio", icon: Ratio, action: () => setIsSmartAspectRatioOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartAspectRatio },
                { divider: true, label: "" },
                { label: "Smart Style", icon: Palette, action: () => setIsStyleOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.changeStyle },
                { label: "Smart Photo", icon: Camera, action: () => liveSelectedImage && jobService.createSmartPhotoJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartPhoto },
                { label: "Smart Engrave", icon: Pencil, action: () => liveSelectedImage && jobService.createSmartEngraveJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartEngrave },
                { label: "Smart Upscale", icon: Sparkles, action: () => liveSelectedImage && jobService.createSmartUpscaleJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartUpscale },
                { label: "Smart Clean", icon: Eraser, action: () => liveSelectedImage && jobService.createSmartTextRemovalJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartTextRemoval },
                { label: "Smart Mirror", icon: FlipHorizontal, action: () => liveSelectedImage && jobService.createSmartMirrorJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartMirror },
                { divider: true, label: "" },
                { label: "Smart Fill", icon: Droplets, action: () => setIsSmartFillOpen(true), disabled: !hasImage, tooltipDesc: "Flood the environment with material" },
                { label: "Smart Background", icon: ImageIcon, action: () => setIsBgSelectOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartBackground },
                { label: "Smart Lighting", icon: Sun, action: () => setIsLightingSelectOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartLighting },
                { label: "Smart Contrast", icon: Palette, action: () => setIsSmartContrastOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartContrast },
            ]
        },
        {
            label: "Image",
            submenu: [
                { label: "Generate New...", icon: ImagePlus, action: () => setIsGenerateImageModalOpen(true) },
                { label: "Combine Images...", icon: LayersIcon, action: () => setIsCombineOpen(true) },
                { label: "Clear Audience", icon: UserMinus, action: () => liveSelectedImage && jobService.createClearAudienceJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.editing.clearAudience },
                { divider: true, label: "" },
                { label: "Crop Selection", icon: BoxSelect, action: () => setIsCropOpen(true), disabled: !hasImage },
                { label: "Resize / Upscale", icon: Maximize2, action: () => liveSelectedImage && jobService.createUpscaleJob(liveSelectedImage), disabled: !hasImage },
                { label: "Draw / Paint", icon: Pencil, action: () => setIsDrawModalOpen(true), disabled: !hasImage },
                { label: "Custom Prompt", icon: Terminal, action: () => setIsCustomPromptOpen(true), disabled: !hasImage },
            ]
        },
        {
            label: "Characters",
            submenu: [
                { label: "Extract Person", icon: User, action: () => setIsExtractModalOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.extractPersonSingle },
                { label: "Generate Persona", icon: Fingerprint, action: () => liveSelectedImage && jobService.runGeneratePersona(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.analysis.generatePersona },
                { label: "Character Sheet", icon: Columns, action: () => liveSelectedImage && jobService.createCharacterOverviewJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.editing.charSheetCommon },
                { label: "Portrait Studio", icon: Camera, action: () => setIsPortraitModalOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.portrait },
            ]
        },
        {
            label: "Creative",
            submenu: [
                { label: "Generate Story", icon: BookOpen, action: () => liveSelectedImage && jobService.runGenerateStory(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.analysis.generateStory },
                { label: "Comic Strip", icon: BookOpenCheck, action: () => setIsComicModalOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.comicCommon },
                { label: "Video Generation", icon: Video, action: () => setIsVideoModalOpen(true), disabled: !hasImage },
                { label: "Apply Topic", icon: LayoutTemplate, action: () => setIsTopicModalOpen(true), disabled: !hasImage, tooltipDesc: PROMPTS.editing.smartTopic },
                { label: "Generate Book Title", icon: Book, action: () => liveSelectedImage && jobService.createTitleJob(liveSelectedImage), disabled: !hasImage, tooltipDesc: PROMPTS.editing.bookTitle },
            ]
        },
        {
            label: "Documentation",
            submenu: [
                // ...
            ]
        }
    ];

    if (!apiKeySet) {
        return (
            <div className="h-screen w-screen bg-gray-950 flex flex-col items-center justify-center text-center p-8">
                {/* ... existing welcome screen ... */}
                <div className="max-w-md space-y-6">
                    <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 shadow-2xl">
                        <div className="p-4 bg-violet-900/30 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                            <Key className="w-10 h-10 text-violet-500" />
                        </div>
                        <h1 className="text-3xl font-black text-white mb-2">Welcome to Image Maker</h1>
                        <p className="text-gray-400 mb-8">To begin, please select your Google AI Studio API Key. This key is stored locally in your browser session.</p>
                        <button 
                            onClick={handleApiKeySelect}
                            className="w-full py-4 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-violet-900/20 flex items-center justify-center gap-2"
                        >
                            <Key className="w-5 h-5" /> Select API Key
                        </button>
                        <p className="text-xs text-gray-600 mt-6">
                            Need a key? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:underline">Get one from Google AI Studio</a>.
                            Ensure billing is enabled for Imagen/Veo features.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div 
            className="h-screen w-screen bg-gray-950 flex flex-col text-gray-100 overflow-hidden font-sans"
            onDragEnter={handleDragEnter}
        >
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => { if(e.target.files?.[0]) jobService.addHistoryItem(e.target.files[0], "File Upload"); }} />
            
            <Header 
                isSidebarOpen={isSidebarOpen}
                onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
                menuStructure={menuStructure}
                apiKeySet={apiKeySet}
                onApiKeySelect={handleApiKeySelect}
                freeTierMode={jobService.freeTierMode}
                isQueuePaused={isQueuePaused}
                onResumeQueue={() => { jobService.isQueuePaused = false; }}
            />

            <div className="flex-1 flex overflow-hidden relative">
                {isSidebarOpen && (
                    <Sidebar 
                        isOpen={isSidebarOpen}
                        history={history}
                        jobs={jobs}
                        selectedImageId={liveSelectedImage?.id}
                        onSelectImage={setSelectedImage}
                        onSelectJob={setSelectedJob}
                        onUploadClick={() => fileInputRef.current?.click()}
                        onCloudClick={() => setIsCloudBrowserOpen(true)}
                        hasCompletedImageJobs={hasCompletedImageJobs}
                        onRepeatJob={handleRepeatLastJob}
                    />
                )}

                {isSidebarOpen && (
                    <div className="w-1 bg-gray-900 border-l border-r border-gray-800 flex-none z-10 shadow-[inset_0_0_4px_rgba(0,0,0,0.5)]" />
                )}

                <main className="flex-1 flex flex-col min-w-0 bg-gray-950 overflow-hidden relative">
                    
                    {/* Job History Strip */}
                    <div className="h-12 bg-gray-900 border-b border-gray-800 flex items-center px-4 gap-2 overflow-x-auto no-scrollbar shrink-0 z-20 w-full">
                        {executedJobs.map(job => {
                            const isCompact = job.status === JobStatus.FINISHED || job.status === JobStatus.FAILED;
                            return (
                                <div 
                                    key={job.id} 
                                    onClick={() => setSelectedJob(job)}
                                    onContextMenu={(e) => handleContextMenu(e, job)}
                                    title={job.name || job.type}
                                    className={`
                                        flex items-center gap-2 py-1.5 rounded-lg border cursor-pointer transition-all whitespace-nowrap select-none
                                        ${isCompact ? 'px-2' : 'px-3 min-w-[120px] max-w-[200px]'}
                                        ${selectedJob?.id === job.id ? 'bg-violet-900/30 border-violet-500 text-violet-200' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'}
                                    `}
                                >
                                    {job.status === JobStatus.RUNNING ? <Loader2 className="w-3 h-3 animate-spin text-blue-400" /> :
                                        job.status === JobStatus.FAILED ? <AlertCircle className="w-3 h-3 text-red-500" /> :
                                        job.status === JobStatus.FINISHED ? <CheckCircle2 className="w-3 h-3 text-green-500" /> :
                                        <Circle className="w-3 h-3 text-yellow-500" />}
                                    {!isCompact && <span className="text-xs font-bold truncate">{job.name || job.type}</span>}
                                </div>
                            );
                        })}
                        {executedJobs.length === 0 && <span className="text-xs text-gray-600 italic">No job history for this item.</span>}
                    </div>

                    <div className="flex-1 flex overflow-hidden relative">
                        {liveSelectedImage ? (
                            <>
                                {/* Center: Character Sheet */}
                                <div className="flex-1 bg-gray-900/50 flex flex-col overflow-hidden relative z-0">
                                    {liveSelectedImage.peopleDetection ? (
                                        <CharacterSheetView 
                                            person={selectedPerson} 
                                            image={liveSelectedImage}
                                            onGenerate={(type) => jobService.runCharacterAnalysis(liveSelectedImage, selectedPersonIndex, type)}
                                            onGenerateAll={() => jobService.runFullCharacterAnalysis(liveSelectedImage, selectedPersonIndex)}
                                            onEditSection={(title, key, data) => setEditingSection({ title, key, data })}
                                        />
                                    ) : (
                                        <div className="flex-1 flex flex-col items-center justify-center text-gray-600 p-8 text-center">
                                            {isDetecting ? (
                                                <div className="flex flex-col items-center gap-3 animate-pulse">
                                                    <Loader2 className="w-12 h-12 text-violet-500 animate-spin" />
                                                    <p className="text-sm font-bold text-violet-400">Detecting subjects...</p>
                                                </div>
                                            ) : (
                                                <>
                                                    <ScanFace className="w-12 h-12 mb-4 opacity-20" />
                                                    <p className="text-sm font-medium">No subjects detected yet.</p>
                                                    <button onClick={() => jobService.runCountPeople(liveSelectedImage)} className="mt-4 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded text-xs font-bold">Run Detection</button>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Right Sidebar */}
                                <div className="w-[400px] flex flex-col bg-gray-900 border-l border-gray-800 shrink-0 z-10 overflow-y-auto custom-scrollbar">
                                    <div className="p-3 border-b border-gray-800 bg-gray-900 sticky top-0 z-20 flex justify-between items-center">
                                        <div className="flex flex-col min-w-0 pr-2">
                                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Selected Image</h3>
                                            {liveSelectedImage.origin && (
                                                <div className="text-[10px] text-gray-400 truncate max-w-[200px] font-mono flex items-center gap-1 mt-0.5" title={liveSelectedImage.origin}>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500 inline-block shrink-0"></span>
                                                    {liveSelectedImage.origin}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="p-4 border-b border-gray-800 bg-gray-900 z-10">
                                        <div 
                                            ref={imageContainerRef}
                                            className="relative shadow-2xl group w-full bg-black rounded-lg overflow-hidden border border-gray-700 cursor-crosshair"
                                            onMouseMove={handleImageMouseMove}
                                            onMouseLeave={handleImageMouseLeave}
                                            onClick={handleImageClick}
                                        >
                                            <img 
                                                src={liveSelectedImage.url} 
                                                alt={liveSelectedImage.title} 
                                                className="w-full h-auto object-contain block pointer-events-none"
                                            />
                                            {activePerson && activePerson.box_2d && (
                                                <div 
                                                    className={`absolute border-2 z-10 pointer-events-none transition-all duration-150 ${isActiveSelected ? 'border-red-500 shadow-[0_0_8px_rgba(220,38,38,0.8)]' : 'border-white shadow-[0_0_8px_rgba(255,255,255,0.8)]'}`}
                                                    style={{
                                                        top: `${activePerson.box_2d[0] / 10}%`,
                                                        left: `${activePerson.box_2d[1] / 10}%`,
                                                        height: `${(activePerson.box_2d[2] - activePerson.box_2d[0]) / 10}%`,
                                                        width: `${(activePerson.box_2d[3] - activePerson.box_2d[1]) / 10}%`,
                                                    }}
                                                />
                                            )}
                                            {/* Floating Controls */}
                                            <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20 pointer-events-auto">
                                                <button onClick={(e) => { e.stopPropagation(); setIsCropOpen(true); }} className="p-1.5 bg-black/60 backdrop-blur rounded-lg text-white hover:bg-violet-600 transition-colors" title="Crop"><BoxSelect className="w-3 h-3" /></button>
                                                <button onClick={(e) => { e.stopPropagation(); setIsDrawModalOpen(true); }} className="p-1.5 bg-black/60 backdrop-blur rounded-lg text-white hover:bg-violet-600 transition-colors" title="Draw"><Pencil className="w-3 h-3" /></button>
                                                <button onClick={(e) => { e.stopPropagation(); liveSelectedImage && jobService.runSafetyCheck(liveSelectedImage); }} className="p-1.5 bg-black/60 backdrop-blur rounded-lg text-white hover:bg-violet-600 transition-colors" title="Safety Check"><ShieldCheck className="w-3 h-3" /></button>
                                                <button onClick={(e) => { e.stopPropagation(); setLightboxData({ url: liveSelectedImage.url, title: liveSelectedImage.title }); }} className="p-1.5 bg-black/60 backdrop-blur rounded-lg text-white hover:bg-violet-600 transition-colors" title="Lightbox"><Maximize2 className="w-3 h-3" /></button>
                                            </div>
                                            <div className="absolute bottom-2 left-2 flex gap-1 flex-wrap z-20 pointer-events-none">
                                                {liveSelectedImage.detectedStyle && <span className="px-1.5 py-0.5 bg-black/60 backdrop-blur text-[9px] text-white rounded border border-white/10 font-mono">{liveSelectedImage.detectedStyle}</span>}
                                                {liveSelectedImage.fileDetails && <span className="px-1.5 py-0.5 bg-black/60 backdrop-blur text-[9px] text-gray-300 rounded border border-white/10 font-mono">{Math.round(liveSelectedImage.fileDetails.size / 1024)} KB</span>}
                                            </div>
                                        </div>
                                    </div>

                                    {liveSelectedImage.peopleDetection && liveSelectedImage.peopleDetection.people.length > 0 && (
                                        <div className="p-3 bg-gray-900 border-b border-gray-800">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Selected Subject</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <User className="h-4 w-4 text-violet-500" />
                                                </div>
                                                <select
                                                    value={selectedPersonIndex}
                                                    onChange={(e) => setSelectedPersonIndex(Number(e.target.value))}
                                                    className="block w-full pl-10 pr-10 py-2.5 text-xs font-bold bg-gray-950 border border-gray-700 rounded-lg text-gray-200 focus:ring-1 focus:ring-violet-500 focus:border-violet-500 outline-none appearance-none cursor-pointer hover:border-gray-600 transition-colors"
                                                >
                                                    {liveSelectedImage.peopleDetection.people
                                                        .map((p, idx) => ({ ...p, originalIndex: idx, area: (p.box_2d && p.box_2d.length === 4) ? (p.box_2d[3] - p.box_2d[1]) * (p.box_2d[2] - p.box_2d[0]) : 0 }))
                                                        .sort((a, b) => b.area - a.area)
                                                        .map((p) => (
                                                            <option key={p.originalIndex} value={p.originalIndex}>
                                                                {p.name || `Person ${p.originalIndex + 1}`} {p.gender ? `• ${p.gender}` : ''}
                                                            </option>
                                                        ))
                                                    }
                                                </select>
                                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                                    <ChevronDown className="h-4 w-4 text-gray-500" />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {liveSelectedImage.peopleDetection && (
                                        <div className="p-3 bg-gray-900 border-b border-gray-800 grid grid-cols-2 gap-2 shrink-0">
                                            <button 
                                                onClick={() => {
                                                    const p = liveSelectedImage.peopleDetection?.people[selectedPersonIndex];
                                                    if(p) jobService.extractSpecificPerson(liveSelectedImage.id, p, false); 
                                                }}
                                                className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-bold rounded border border-gray-700 flex items-center justify-center gap-2"
                                            >
                                                <Scissors className="w-3 h-3" /> Cut Out
                                            </button>
                                            <button 
                                                onClick={() => {
                                                    const p = liveSelectedImage.peopleDetection?.people[selectedPersonIndex];
                                                    if(p) jobService.extractSpecificPerson(liveSelectedImage.id, p, true);
                                                }}
                                                className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-bold rounded border border-gray-700 flex items-center justify-center gap-2"
                                            >
                                                <LayersIcon className="w-3 h-3" /> Context
                                            </button>
                                            {liveSelectedImage.peopleDetection.people.length > 0 && (
                                                <button 
                                                    onClick={() => {
                                                        liveSelectedImage.peopleDetection?.people.forEach(p => {
                                                            jobService.extractSpecificPerson(liveSelectedImage.id, p, false);
                                                        });
                                                    }}
                                                    className="col-span-2 mt-1 px-3 py-2 bg-green-900/20 hover:bg-green-900/40 text-green-400 text-xs font-bold rounded border border-green-900/50 flex items-center justify-center gap-2 transition-colors"
                                                >
                                                    <FolderInput className="w-3 h-3" /> Extract All to Workspace
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-600">
                                <div className="w-24 h-24 bg-gray-900 rounded-full flex items-center justify-center mb-6 shadow-inner">
                                    <Layout className="w-10 h-10 opacity-20" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-500 mb-2">No Image Selected</h2>
                                <p className="text-sm text-gray-600 max-w-xs text-center">Select an image from the library or upload a new one to begin editing.</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <StatusBar 
                stats={statusStats}
                runningJob={runningJob}
                runningPersonName={runningPersonName}
                runningJobFilename={runningJobFilename}
                onRunQueue={() => jobService.triggerQueueProcessing()}
                onClearStatus={handleClearStatus}
            />

            {contextMenu && (
                <>
                    <div className="fixed inset-0 z-[190]" onClick={() => setContextMenu(null)} onContextMenu={(e) => { e.preventDefault(); setContextMenu(null); }} />
                    <div className="fixed z-[200] bg-gray-900 border border-gray-700 rounded-lg shadow-2xl py-1 min-w-[160px] animate-in fade-in zoom-in-95 duration-75" style={{ top: contextMenu.y + 5, left: contextMenu.x + 5 }}>
                        {/* Context Menu Content */}
                    </div>
                </>
            )}

            {isDragging && (
                <div 
                    className="fixed inset-0 z-[100] bg-violet-900/80 backdrop-blur-sm flex items-center justify-center animate-in fade-in duration-200 pointer-events-auto"
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                >
                    <div className="bg-gray-950 p-12 rounded-3xl border-4 border-dashed border-violet-400 shadow-2xl flex flex-col items-center relative">
                        <Upload className="w-20 h-20 text-violet-400 mb-6 animate-bounce" />
                        <h2 className="text-3xl font-black text-white mb-2">Drop to Import</h2>
                        <p className="text-violet-300 font-medium mb-8">Add images to your library</p>
                        <button 
                            onClick={(e) => { e.stopPropagation(); setIsDragging(false); dragCounter.current = 0; }}
                            className="px-6 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-bold border border-gray-700 transition-colors pointer-events-auto"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {liveSelectedJob && (
                <JobDetailsModal 
                    job={liveSelectedJob} 
                    onClose={() => setSelectedJob(null)} 
                    onRetry={() => jobService.retryJob(liveSelectedJob)}
                    onCancel={() => jobService.cancelJob(liveSelectedJob)}
                    onDelete={() => { jobService.deleteJob(liveSelectedJob.id); setSelectedJob(null); }}
                    onPromote={() => jobService.promoteJob(liveSelectedJob)}
                />
            )}
            
            <ConfigurationModal isOpen={isConfigOpen} onClose={() => setIsConfigOpen(false)} />
            <ConsoleModal isOpen={isConsoleOpen} onClose={() => setIsConsoleOpen(false)} />
            <CombineImagesModal isOpen={isCombineOpen} onClose={() => setIsCombineOpen(false)} history={history} jobs={jobs} onCombine={(ids, bgId, ratio, instr) => jobService.createCombineJob(ids, bgId, ratio, instr)} />
            {liveSelectedImage && <PoseSelectionModal isOpen={isPoseOpen} onClose={() => setIsPoseOpen(false)} onSelectPose={(pose, keepBg) => jobService.createPoseJob(liveSelectedImage, pose, keepBg)} />}
            {liveSelectedImage && <RotationModal isOpen={isRotationOpen} onClose={() => setIsRotationOpen(false)} image={liveSelectedImage} onRotate={(y, p, k) => jobService.createRotationJob(liveSelectedImage, y, p, k)} />}
            <BackgroundSelectionModal isOpen={isBgSelectOpen} onClose={() => setIsBgSelectOpen(false)} history={history} onSelectBackground={(bg, isUp, upId) => jobService.createChangeBackgroundJob(liveSelectedImage!, bg, isUp, upId)} />
            <ClothingSelectionModal isOpen={isClothingSelectOpen} onClose={() => setIsClothingSelectOpen(false)} onSelectClothing={(c) => jobService.createChangeClothesJob(liveSelectedImage!, c)} />
            {liveSelectedImage && <SmartClothesModal isOpen={isSmartClothesOpen} onClose={() => setIsSmartClothesOpen(false)} image={liveSelectedImage} onConfirm={(config) => jobService.createSmartClothesJob(liveSelectedImage, config)} />}
            <SpeciesSelectionModal isOpen={isSpeciesSelectOpen} onClose={() => setIsSpeciesSelectOpen(false)} onSelectSpecies={(s) => jobService.createChangeSpeciesJob(liveSelectedImage!, s)} />
            {liveSelectedImage && <PersonSelectionModal isOpen={isPersonSelectOpen} onClose={() => setIsPersonSelectOpen(false)} image={liveSelectedImage} onExtract={(boxes) => jobService.runManualExtraction(liveSelectedImage, boxes)} />}
            {liveSelectedImage && <ExtractPersonsModal isOpen={isExtractModalOpen} onClose={() => setIsExtractModalOpen(false)} image={liveSelectedImage} onExtract={(indices, keepBg) => { indices.forEach(idx => { const p = liveSelectedImage.peopleDetection?.people[idx]; if (p) jobService.extractSpecificPerson(liveSelectedImage.id, p, keepBg); }); }} />}
            {liveSelectedImage && <ImageCropModal isOpen={isCropOpen} onClose={() => setIsCropOpen(false)} image={liveSelectedImage} onCrop={(box) => jobService.createSmartCropJob(liveSelectedImage, box)} />}
            <HairSelectionModal isOpen={isHairSelectOpen} onClose={() => setIsHairSelectOpen(false)} onSelectHair={(h) => jobService.createChangeHairJob(liveSelectedImage!, h)} />
            <LightingSelectionModal isOpen={isLightingSelectOpen} onClose={() => setIsLightingSelectOpen(false)} onSelectLighting={(l) => jobService.createChangeLightingJob(liveSelectedImage!, l)} />
            <CustomPromptModal isOpen={isCustomPromptOpen} onClose={() => setIsCustomPromptOpen(false)} onSubmit={(p) => jobService.createCustomPromptJob(liveSelectedImage!, p)} />
            <AgeSelectionModal isOpen={isAgeSelectOpen} onClose={() => setIsAgeSelectOpen(false)} onSelectAge={(age) => jobService.createChangeAgeJob(liveSelectedImage!, age)} />
            {liveSelectedImage && <DrawModal isOpen={isDrawModalOpen} onClose={() => setIsDrawModalOpen(false)} image={liveSelectedImage} onConfirm={(dataUrl, remove) => { if (remove) { jobService.handleDrawResult(liveSelectedImage.id, dataUrl, true); jobService.createFixPersonJob(liveSelectedImage); } else { jobService.handleDrawResult(liveSelectedImage.id, dataUrl, false); } }} />}
            <TopicSelectionModal isOpen={isTopicModalOpen} onClose={() => setIsTopicModalOpen(false)} onSelectTopics={(topics, cloth) => { topics.forEach(t => jobService.createSmartTopicJob(liveSelectedImage!, t.name, cloth, t.description)); }} />
            <SmartEyesModal isOpen={isSmartEyesOpen} onClose={() => setIsSmartEyesOpen(false)} onConfirm={(prompt) => jobService.createSmartEyesJob(liveSelectedImage!, prompt)} />
            <SmartTransparencyModal isOpen={isSmartTransparencyOpen} onClose={() => setIsSmartTransparencyOpen(false)} onConfirm={(method, intensity) => jobService.createSmartTransparencyJob(liveSelectedImage!, method, intensity)} />
            <SmartDamageModal isOpen={isSmartDamageOpen} onClose={() => setIsSmartDamageOpen(false)} onConfirm={(clothingDamage, wounds, filth) => jobService.createSmartDamageJob(liveSelectedImage!, clothingDamage, wounds, filth)} />
            <SmartShoesModal isOpen={isSmartShoesOpen} onClose={() => setIsSmartShoesOpen(false)} onConfirm={(shoeStyle, decorations, ankletType, ankletThickness) => jobService.createSmartShoesJob(liveSelectedImage!, shoeStyle, decorations, ankletType, ankletThickness)} />
            <SmartChainsModal isOpen={isSmartChainsOpen} onClose={() => setIsSmartChainsOpen(false)} onConfirm={(material, bodyParts) => jobService.createSmartChainsJob(liveSelectedImage!, material, bodyParts)} />
            <SmartSelectionModal isOpen={isSmartSkinOpen} onClose={() => setIsSmartSkinOpen(false)} title="Smart Skin" icon={Fingerprint} treeData={SKIN_OPTIONS} onConfirm={(val) => jobService.createSmartSkinJob(liveSelectedImage!, val)} />
            <SmartSelectionModal isOpen={isSmartBodyShapeOpen} onClose={() => setIsSmartBodyShapeOpen(false)} title="Smart Body Shape" icon={User} treeData={BODY_SHAPE_CATEGORIES} onConfirm={(val) => jobService.createSmartBodyShapeJob(liveSelectedImage!, val)} />
            <SmartSelectionModal isOpen={isSmartContrastOpen} onClose={() => setIsSmartContrastOpen(false)} title="Smart Contrast" icon={Palette} treeData={CONTRAST_CATEGORIES} onConfirm={(val) => jobService.createSmartContrastJob(liveSelectedImage!, val)} />
            <SmartSelectionModal isOpen={isExpressionOpen} onClose={() => setIsExpressionOpen(false)} title="Smart Expression" icon={Smile} treeData={PORTRAIT_EXPRESSIONS} onConfirm={(val) => jobService.createChangeExpressionJob(liveSelectedImage!, val)} />
            <SmartSelectionModal isOpen={isStyleOpen} onClose={() => setIsStyleOpen(false)} title="Smart Style" icon={Palette} treeData={{ "Art Styles": STYLE_OPTIONS }} onConfirm={(val) => jobService.createChangeStyleJob(liveSelectedImage!, val)} />
            {liveSelectedImage && <PortraitModal isOpen={isPortraitModalOpen} onClose={() => setIsPortraitModalOpen(false)} image={liveSelectedImage} onConfirm={(config) => jobService.createPortraitJob(liveSelectedImage, config)} />}
            {liveSelectedImage && <ComicGenModal isOpen={isComicModalOpen} onClose={() => setIsComicModalOpen(false)} image={liveSelectedImage} onConfirm={(config) => jobService.createComicJob(liveSelectedImage, config)} />}
            {liveSelectedImage && <VideoGenerationModal isOpen={isVideoModalOpen} onClose={() => setIsVideoModalOpen(false)} image={liveSelectedImage} />}
            {liveSelectedImage && <GeneratePromptModal isOpen={isGeneratePromptModalOpen} onClose={() => setIsGeneratePromptModalOpen(false)} image={liveSelectedImage} />}
            {liveSelectedImage && <SmartPartnerModal isOpen={isSmartPartnerOpen} onClose={() => setIsSmartPartnerOpen(false)} onConfirm={(config) => jobService.createSmartPartnerJob(liveSelectedImage, config)} />}
            {liveSelectedImage && <SmartAspectRatioModal isOpen={isSmartAspectRatioOpen} onClose={() => setIsSmartAspectRatioOpen(false)} image={liveSelectedImage} onConfirm={(w, h, p) => jobService.createSmartAspectRatioJob(liveSelectedImage, w, h, p)} />}
            {liveSelectedImage && <SmartFillModal isOpen={isSmartFillOpen} onClose={() => setIsSmartFillOpen(false)} onConfirm={(m, h) => jobService.createSmartFillJob(liveSelectedImage, m, h)} />}
            {liveSelectedImage && <SmartUndressModal isOpen={isSmartUndressOpen} onClose={() => setIsSmartUndressOpen(false)} image={liveSelectedImage} onConfirm={(c) => jobService.createSmartUndressJob(liveSelectedImage, c)} />}
            
            {promptResultEvent && (
                <PromptResultModal isOpen={!!promptResultEvent} onClose={() => jobService.clearPromptResultEvent()} data={promptResultEvent} />
            )}

            {lightboxData && (
                <LightboxModal imageUrl={lightboxData.url} title={lightboxData.title} onClose={() => setLightboxData(null)} />
            )}

            {confirmModal && (
                <ConfirmationModal isOpen={confirmModal.isOpen} onClose={() => setConfirmModal(null)} onConfirm={confirmModal.onConfirm} title={confirmModal.title} message={confirmModal.message} confirmLabel={confirmModal.confirmLabel} isDanger={confirmModal.isDanger} />
            )}

            <ImageMarkerModal isOpen={isCloudBrowserOpen} onClose={() => setIsCloudBrowserOpen(false)} />
            <GenerateImageModal isOpen={isGenerateImageModalOpen} onClose={() => setIsGenerateImageModalOpen(false)} />
            <MarkdownViewerModal isOpen={!!reportContent} onClose={() => { setReportContent(null); jobService.clearMarkdownEvent(); }} content={reportContent || ""} title={reportTitle} />
            
            {editingSection && (
                <SectionEditorModal 
                    isOpen={!!editingSection} 
                    onClose={() => setEditingSection(null)} 
                    title={editingSection.title} 
                    data={editingSection.data} 
                    onSave={(newData) => {
                        if (liveSelectedImage && selectedPersonIndex !== undefined) {
                            jobService.updatePersonDetails(liveSelectedImage.id, selectedPersonIndex, { [editingSection.key]: newData });
                        }
                    }}
                />
            )}
        </div>
    );
};