// ... existing imports
import { 
    Job, JobType, JobStatus, JobAttribute, HistoryItem, Person, Transformation, 
    LogType, LogSource, BodyPart, CharacterPhysical, CharacterMental, CharacterSpiritual, CharacterBackstory, CharacterPossessions, RPGStats, SocialRelations, PartyMemberConfig
} from '../types';
import { logger } from './loggerService';
import * as gemini from './geminiService';
import { storageService } from './storageService';
import { nameService } from './nameService';
import { PROMPTS, fill } from '../constants/prompts';

// ... existing helper functions ...
export const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

export const getMainPersonName = (item?: HistoryItem): string | null => {
    if (!item?.peopleDetection?.people) return null;
    return item.peopleDetection.people[0]?.name || null;
};

const getClosestAspectRatio = (width: number, height: number): string => {
    const target = width / height;
    const ratios = {
        '1:1': 1.0,
        '3:4': 0.75,
        '4:3': 1.333,
        '9:16': 0.5625,
        '16:9': 1.777,
    };
    
    let bestRatio = '1:1';
    let minDiff = Infinity;
    
    Object.entries(ratios).forEach(([key, val]) => {
        const diff = Math.abs(target - val);
        if (diff < minDiff) {
            minDiff = diff;
            bestRatio = key;
        }
    });
    return bestRatio;
};

// ... existing getJobAttribute function ...
const getJobAttribute = (type: JobType): JobAttribute => {
    switch (type) {
        // Data Jobs
        case JobType.COUNT_PEOPLE:
        case JobType.GENERATE_FILENAME:
        case JobType.DETECT_STYLE:
            return JobAttribute.DATA;

        // Image Jobs
        case JobType.GENERATE_IMAGE:
        case JobType.GENERIC_GENERATE:
        case JobType.COMBINE_IMAGES:
        case JobType.TRANSFORM_IMAGE:
        case JobType.MIRROR_IMAGE:
        case JobType.SMART_MIRROR:
        case JobType.SMART_CROP:
        case JobType.SMART_UPSCALE:
        case JobType.SMART_TEXT_REMOVAL:
        case JobType.EXTRACT_PERSONS:
        case JobType.SAVE_CROP:
        case JobType.CHANGE_BACKGROUND:
        case JobType.CHANGE_CLOTHES:
        case JobType.SMART_CLOTHES:
        case JobType.CHANGE_SPECIES:
        case JobType.CHANGE_HAIR:
        case JobType.CHANGE_LIGHTING:
        case JobType.SMART_LIGHTING:
        case JobType.CHANGE_AGE:
        case JobType.CUSTOM_PROMPT:
        case JobType.UPSCALE:
        case JobType.SMART_POSE:
        case JobType.MODIFY_POSE:
        case JobType.ROTATE_SUBJECT:
        case JobType.SMART_ROTATE:
        case JobType.SMART_ASPECT_RATIO:
        case JobType.REMOVE_ARTIFACTS:
        case JobType.SMART_PERSONS:
        case JobType.SMART_CONTRAST:
        case JobType.SMART_CLEANUP:
        case JobType.SMART_SPECIES:
        case JobType.SMART_SKIN:
        case JobType.SMART_HAIR:
        case JobType.SMART_PHOTO:
        case JobType.SMART_ENGRAVE:
        case JobType.SMART_EYES:
        case JobType.SMART_TRANSPARENCY:
        case JobType.SMART_BODYSHAPE:
        case JobType.GENERATE_PORTRAIT:
        case JobType.CHANGE_EXPRESSION:
        case JobType.SMART_TOPIC:
        case JobType.SMART_FULL_BODY_ZOOM:
        case JobType.MAKE_DECENT:
        case JobType.COMBINE_CHARACTER_SHEET:
        case JobType.GENERATE_COMIC:
        case JobType.GENERATE_TITLE:
        case JobType.RENDER_CHARACTER_SHEET:
        case JobType.SMART_UNDRESS:
        case JobType.SMART_STRIP_POKER:
        case JobType.SMART_DAMAGE:
        case JobType.SMART_SHOES:
        case JobType.SMART_CHAINS:
        case JobType.CHANGE_STYLE:
        case JobType.SMART_PARTNER:
        case JobType.CLEAR_AUDIENCE:
        case JobType.SMART_FILL:
            return JobAttribute.IMAGE;

        // Video Jobs
        case JobType.GENERATE_VIDEO:
            return JobAttribute.VIDEO;

        // Markdown Jobs
        case JobType.GENERATE_STORY:
        case JobType.GENERATE_PERSONA:
        case JobType.FULL_VISION_ANALYSIS:
        case JobType.DESCRIBE_PARTY:
        case JobType.EXPLAIN_FAILURES:
            return JobAttribute.MARKDOWN;

        // JSON Jobs
        case JobType.ANALYZE_PHYSICAL:
        case JobType.ANALYZE_MENTAL:
        case JobType.ANALYZE_SPIRITUAL:
        case JobType.ANALYZE_POSSESSIONS:
        case JobType.GENERATE_PERSON_BACKSTORY:
        case JobType.ANALYZE_RPG_STATS:
        case JobType.ANALYZE_SKILLS:
        case JobType.ANALYZE_SOCIAL:
        case JobType.EXTRACT_POSE:
        case JobType.EXTRACT_CLOTHES:
        case JobType.EXTRACT_HAIR:
        case JobType.EXTRACT_HEAD:
        case JobType.SAFETY_CHECK: // Returns report
        case JobType.GENERATE_STABLE_DIFFUSION_PROMPT: // Returns prompt JSON
            return JobAttribute.JSON;

        // Text Jobs
        case JobType.DESCRIBE_IMAGE:
        case JobType.SUGGEST_VIDEO_PROMPT:
            return JobAttribute.TEXT;

        default:
            return JobAttribute.TEXT;
    }
};

class JobService {
    // ... state properties
    private jobs: Job[] = [];
    private history: HistoryItem[] = [];
    private listeners: Set<() => void> = new Set();
    
    // Configuration / Flags
    public isQueuePaused = false;
    public freeTierMode = false;
    public concurrencyLimit = 5;
    public autoRetry = false;
    public autoAddToWorkspace = true; // Enabled by default
    public useSelected = false;
    public markdownEvent: { content: string, title: string } | null = null;
    public promptResultEvent: { prompt: string, negativePrompt: string, suggestions: string, generator?: string } | null = null;
    public selectedItems: Set<string> = new Set();
    public transformations: Transformation[] = [];
    public aiSettings = {
        analysisModel: 'gemini-3-flash-preview',
        generationModel: 'gemini-2.5-flash-image',
        transformationModel: 'gemini-2.5-flash-image'
    };

    private processing = false;
    private snapshot: any = null; // Cache for useSyncExternalStore

    constructor() {
        this.updateSnapshot();
        this.loadInitialData();
    }

    private updateSnapshot() {
        this.snapshot = {
            jobs: this.jobs,
            history: this.history,
            isQueuePaused: this.isQueuePaused,
            freeTierMode: this.freeTierMode,
            markdownEvent: this.markdownEvent,
            promptResultEvent: this.promptResultEvent,
            autoRetry: this.autoRetry,
            autoAddToWorkspace: this.autoAddToWorkspace,
            useSelected: this.useSelected,
            selectedItems: this.selectedItems,
            transformations: this.transformations,
            aiSettings: this.aiSettings
        };
    }

    private async loadInitialData() {
        const config = await storageService.getConfig();
        if (config) {
            this.concurrencyLimit = config.concurrencyLimit || 5;
            this.freeTierMode = config.freeTierMode || false;
            this.transformations = config.transformations || [];
            if(config.aiSettings) this.aiSettings = config.aiSettings;
        }
        this.notify();
    }

    public subscribe = (listener: () => void): () => void => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };

    public getSnapshot = () => {
        return this.snapshot;
    };

    private notify() {
        this.updateSnapshot();
        this.listeners.forEach(l => l());
    }

    public triggerQueueProcessing() {
        if (!this.processing) {
            this.processQueue();
        }
    }

    private async processQueue() {
        if (this.processing) return;
        this.processing = true;

        try {
            while (true) {
                if (this.isQueuePaused) break;

                const runningCount = this.jobs.filter(j => j.status === JobStatus.RUNNING).length;
                const limit = this.freeTierMode ? 1 : this.concurrencyLimit;
                
                if (runningCount >= limit) break;

                const candidates = this.jobs.filter(j => j.status === JobStatus.WAITING);
                
                candidates.sort((a, b) => {
                    const pA = a.priority || 0;
                    const pB = b.priority || 0;
                    if (pA !== pB) return pB - pA;
                    return a.createdAt.getTime() - b.createdAt.getTime();
                });

                const jobToRun = candidates.find(j => {
                    if (!j.dependencies || j.dependencies.length === 0) return true;
                    const deps = this.jobs.filter(d => j.dependencies?.includes(d.id));
                    const allFinished = deps.every(d => d.status === JobStatus.FINISHED);
                    const anyFailed = deps.some(d => d.status === JobStatus.FAILED || d.status === JobStatus.DEAD || d.status === JobStatus.CANCELLED);
                    
                    if (anyFailed) {
                        this.updateJobStatus(j.id, JobStatus.DEAD, "Dependency failed");
                        return false;
                    }
                    return allFinished;
                });

                if (!jobToRun) break;

                this.runJob(jobToRun);
            }
        } finally {
            this.processing = false;
        }
    }

    private async runJob(job: Job) {
        this.updateJobStatus(job.id, JobStatus.RUNNING);
        
        try {
            let result: any;
            let executionDebug: any = undefined;
            let executionPrompt: string = job.prompt || "";

            const item = this.history.find(h => h.id === job.imageId);
            let imageBase64 = item ? item.url : "";
            const personIdx = job.metadata?.personIndex ?? 0;
            const person = item?.peopleDetection?.people[personIdx];
            const boxStr = person ? JSON.stringify(person.box_2d) : "[]";
            const name = person?.name || "the subject";

            switch (job.type) {
                // ... (previous cases) ...
                case JobType.COUNT_PEOPLE:
                    const knownNames = job.metadata?.suggestedNames;
                    let suggestionText = "Assign names based on appearance.";
                    if (knownNames && knownNames.length > 0) {
                        suggestionText = `Identify these people if present: ${knownNames.join(', ')}. Maintain consistency.`;
                    }
                    executionPrompt = fill(PROMPTS.analysis.countPeople, { 
                        suggestionText: suggestionText,
                        exclusionList: nameService.getUsedNames().join(', ')
                    });
                    const countRes = await gemini.countPeople(imageBase64, executionPrompt);
                    result = countRes.data;
                    executionDebug = countRes.debug;
                    this.updateImagePeople(job.imageId, result.people);
                    break;
                
                case JobType.GENERATE_IMAGE:
                    const genRes = await gemini.generateImageFromPrompt(executionPrompt, job.metadata?.negativePrompt || "");
                    result = genRes.data;
                    executionDebug = genRes.debug;
                    break;

                case JobType.GENERATE_VIDEO:
                    const videoRes = await gemini.generateVideo(
                        imageBase64, 
                        executionPrompt, 
                        job.metadata?.videoConfig?.model || 'veo-3.1-fast-generate-preview',
                        job.metadata?.videoConfig?.resolution || '1080p',
                        '16:9'
                    );
                    result = videoRes.data;
                    executionDebug = videoRes.debug;
                    break;

                case JobType.SUGGEST_VIDEO_PROMPT:
                    const suggestRes = await gemini.suggestVideoPrompt(imageBase64);
                    result = suggestRes.data;
                    executionDebug = suggestRes.debug;
                    executionPrompt = PROMPTS.analysis?.suggestVideo || "Analyze this image."; 
                    break;

                // Character Analysis Jobs
                case JobType.ANALYZE_PHYSICAL:
                    executionPrompt = fill(PROMPTS.analysis.charAnalyzePhysical, { box: boxStr });
                    const physRes = await gemini.analyzePhysical(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = physRes.data;
                    executionDebug = physRes.debug;
                    this.updatePersonDetails(job.imageId, personIdx, { physicalAttributes: result });
                    break;

                case JobType.ANALYZE_MENTAL:
                    executionPrompt = fill(PROMPTS.analysis.charAnalyzeMental, { box: boxStr });
                    const mentalRes = await gemini.analyzeMental(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = mentalRes.data;
                    executionDebug = mentalRes.debug;
                    this.updatePersonDetails(job.imageId, personIdx, { mentalAttributes: result });
                    break;

                case JobType.ANALYZE_SPIRITUAL:
                    executionPrompt = fill(PROMPTS.analysis.charAnalyzeSpiritual, { box: boxStr });
                    const spirRes = await gemini.analyzeSpiritual(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = spirRes.data;
                    executionDebug = spirRes.debug;
                    this.updatePersonDetails(job.imageId, personIdx, { spiritualAttributes: result });
                    break;

                case JobType.ANALYZE_POSSESSIONS:
                    executionPrompt = fill(PROMPTS.analysis.charAnalyzePossessions, { box: boxStr });
                    const possRes = await gemini.analyzePossessions(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = possRes.data;
                    executionDebug = possRes.debug;
                    this.updatePersonDetails(job.imageId, personIdx, { possessions: result });
                    break;

                case JobType.GENERATE_PERSON_BACKSTORY:
                    executionPrompt = fill(PROMPTS.analysis.charGenerateBackstory, { name, box: boxStr });
                    const backRes = await gemini.analyzeBackstory(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = backRes.data;
                    executionDebug = backRes.debug;
                    this.updatePersonDetails(job.imageId, personIdx, { backstory: result });
                    break;

                case JobType.ANALYZE_RPG_STATS:
                    executionPrompt = fill(PROMPTS.analysis.charAnalyzeRPGStats, { box: boxStr });
                    const statsRes = await gemini.analyzeRPGStats(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = statsRes.data;
                    executionDebug = statsRes.debug;
                    this.updatePersonDetails(job.imageId, personIdx, { rpgStats: result });
                    break;

                case JobType.ANALYZE_SKILLS:
                    executionPrompt = fill(PROMPTS.analysis.charAnalyzeSkills, { box: boxStr });
                    const skillsRes = await gemini.analyzeSkills(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = skillsRes.data;
                    executionDebug = skillsRes.debug;
                    this.updatePersonDetails(job.imageId, personIdx, { skills: result });
                    break;

                case JobType.ANALYZE_SOCIAL:
                    executionPrompt = fill(PROMPTS.analysis.charAnalyzeSocial, { name, box: boxStr });
                    const socialRes = await gemini.analyzeSocialRelations(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = socialRes.data;
                    executionDebug = socialRes.debug;
                    this.updatePersonDetails(job.imageId, personIdx, { social: result });
                    break;

                case JobType.GENERATE_PERSONA:
                    executionPrompt = fill(PROMPTS.analysis.generatePersona, { exclusionList: nameService.getUsedNames().join(', ') });
                    const personaRes = await gemini.generatePersona(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = personaRes.data;
                    executionDebug = personaRes.debug;
                    break;

                case JobType.GENERATE_STORY:
                    executionPrompt = PROMPTS.analysis.generateStory;
                    const storyRes = await gemini.generateStory(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    result = storyRes.data;
                    executionDebug = storyRes.debug;
                    break;
                
                case JobType.EXPLAIN_FAILURES:
                    // ... (existing implementation)
                    const failedJobs = this.jobs.filter(j => j.imageId === job.imageId && j.status === JobStatus.FAILED);
                    if (failedJobs.length === 0) {
                        result = "No failed jobs found for this image to analyze.";
                    } else {
                        const jobListString = failedJobs.map((j, i) => 
                            `### Job ${i+1}: ${j.name || j.type}\n> **Prompt**: "${j.prompt || 'No prompt provided'}"\n> **Error**: ${j.error || 'Unknown Error'}\n`
                        ).join('\n---\n');
                        const personDesc = item?.peopleDetection?.people.map(p => p.description).join(', ') || "Unknown subjects";
                        executionPrompt = fill(PROMPTS.analysis.explainFailures, { 
                            imageTitle: item?.title || "Untitled Image",
                            detectedPeople: personDesc,
                            jobList: jobListString
                        });
                        const explainRes = await gemini.generateContent(this.aiSettings.analysisModel, executionPrompt, undefined); 
                        result = explainRes.data;
                        executionDebug = explainRes.debug;
                    }
                    break;

                case JobType.DESCRIBE_PARTY:
                    const partyList = job.metadata?.partyData || [];
                    const descRes = await gemini.describeParty(imageBase64, partyList, this.aiSettings.analysisModel);
                    result = descRes.data;
                    executionDebug = descRes.debug;
                    break;

                case JobType.EXTRACT_PERSONS:
                    if (job.metadata?.box_2d) {
                        // Crop using box + 10px padding
                        imageBase64 = await gemini.cropImage(imageBase64, job.metadata.box_2d, 10);
                        
                        // Execute using the PRECISE prompt already set in the job (created by extractSpecificPerson)
                        // Do NOT overwrite executionPrompt here.
                        
                        const extractRes = await gemini.editImage(
                            imageBase64, 
                            executionPrompt, 
                            this.aiSettings.transformationModel,
                            job.metadata.aspectRatio
                        );
                        result = extractRes.data;
                        executionDebug = extractRes.debug;
                    }
                    break;

                case JobType.SMART_CROP:
                    if (job.metadata?.personIndex !== undefined) {
                        // If we have a target person, crop first
                        const p = item?.peopleDetection?.people[job.metadata.personIndex];
                        if (p && p.box_2d) {
                            imageBase64 = await gemini.cropImage(imageBase64, p.box_2d, 10);
                        }
                    } else if (job.metadata?.box_2d) {
                        // Manual crop case if used
                        imageBase64 = await gemini.cropImage(imageBase64, job.metadata.box_2d, 10);
                    }
                    
                    // Fallthrough to default logic with cropped image
                    const smartCropRes = await gemini.editImage(
                        imageBase64, 
                        executionPrompt, 
                        this.aiSettings.transformationModel,
                        job.metadata?.aspectRatio,
                        job.metadata?.quality
                    );
                    result = smartCropRes.data;
                    executionDebug = smartCropRes.debug;
                    break;

                case JobType.SAVE_CROP:
                    if (job.metadata?.box_2d) {
                        result = await gemini.cropImage(imageBase64, job.metadata.box_2d, 0); 
                        executionDebug = { note: "Local Crop" };
                    }
                    break;

                case JobType.GENERATE_FILENAME:
                    // ... (existing logic)
                    if (item.baseFilename && item.origin !== "Web Drop" && item.origin !== "Text to Image" && !job.metadata?.autoDownload) {
                        result = { filename: item.baseFilename + ".png", folder_path: item.folderPath || "/Generated" };
                        executionDebug = { note: "Persisting existing filename" };
                    } else {
                        const context = job.metadata?.nameContext || "Context: Web Download";
                        executionPrompt = fill(PROMPTS.analysis.generateFilename, { nameContext: context });
                        const fileRes = await gemini.generateFilename(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                        result = fileRes.data;
                        executionDebug = fileRes.debug;
                        if (result && result.filename) {
                            let base = result.filename.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9_-]/gi, '_');
                            if (!base) base = "image";
                            const finalName = `${base}.png`;
                            result.filename = finalName;
                            this.updateHistoryItemTitle(job.imageId, finalName, result.folder_path, base);
                        }
                    }
                    break;

                case JobType.GENERATE_STABLE_DIFFUSION_PROMPT:
                    // ... (existing logic)
                    const sdRes = await gemini.generateSDPrompt(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    let parsedResult = sdRes.data;
                    if (!parsedResult.positive && !parsedResult.negative) {
                         const rawRes = await gemini.generateContent(this.aiSettings.analysisModel, executionPrompt, imageBase64);
                         try {
                            let text = rawRes.data.replace(/```json\n?|```/g, '').trim();
                            const json = JSON.parse(text);
                            parsedResult = { positive: json.prompt || json.positive || "", negative: json.negativePrompt || json.negative || "" };
                            if(json.suggestions) (parsedResult as any).suggestions = json.suggestions;
                         } catch (e) {
                            parsedResult = { positive: rawRes.data, negative: "" };
                         }
                         executionDebug = rawRes.debug;
                    } else {
                        executionDebug = sdRes.debug;
                    }
                    result = {
                        prompt: parsedResult.positive,
                        negativePrompt: parsedResult.negative,
                        suggestions: (parsedResult as any).suggestions || "See detailed report for more optimization.",
                        generator: job.metadata?.nameContext ? job.metadata.nameContext.replace('Target: ', '') : undefined
                    };
                    this.promptResultEvent = result;
                    this.notify();
                    break;

                case JobType.SMART_STRIP_POKER:
                    // ... (existing logic)
                    executionPrompt = PROMPTS.analysis.analyzeClothing;
                    const layerRes = await gemini.analyzeClothingLayers(imageBase64, executionPrompt, this.aiSettings.analysisModel);
                    executionDebug = layerRes.debug;
                    const layers = layerRes.data.items || [];
                    let clothingItems = layers.filter(i => i.length > 2);
                    const getStripPriority = (name: string): number => {
                        const n = name.toLowerCase();
                        if (n.match(/hat|cap|beanie|helmet|visor|glass|sunglass/)) return 1;
                        if (n.match(/shoe|boot|sneaker|sandal|heel|sock|footwear/)) return 2;
                        if (n.match(/jacket|coat|blazer|hoodie|vest|cardigan|outer/)) return 3;
                        if (n.match(/shirt|top|blouse|sweater|t-shirt|tank|bra|bodysuit/)) return 4;
                        if (n.match(/pant|jean|skirt|short|trouser|legging|bottom/)) return 5;
                        if (n.match(/underwear|pantie|brief|thong|lingerie|boxer/)) return 6;
                        return 3.5; 
                    };
                    const hasUnderwear = clothingItems.some(i => getStripPriority(i) === 6);
                    if (!hasUnderwear) clothingItems.push("Regular Underwear");
                    clothingItems.sort((a, b) => getStripPriority(a) - getStripPriority(b));
                    if (clothingItems.length === 0) {
                        result = "No removable clothing detected.";
                    } else {
                        result = `Detected ${clothingItems.length} items. Spawning game steps...`;
                        const emotions = ["Confident", "Annoyed", "Worried", "Embarrassed", "Shocked", "Defeated"];
                        for (let i = 0; i < clothingItems.length; i++) {
                            const itemsToRemove = clothingItems.slice(0, i + 1).join(', ');
                            let itemsToKeep = clothingItems.slice(i + 1).join(', ');
                            if (!itemsToKeep || itemsToKeep.trim() === '') itemsToKeep = "White Bikini";
                            const progress = i / clothingItems.length;
                            const emotionIdx = Math.min(Math.floor(progress * emotions.length), emotions.length - 1);
                            const emotion = emotions[emotionIdx];
                            const stepPrompt = fill(PROMPTS.analysis.stripPokerStep, {
                                removedItems: itemsToRemove,
                                remainingItems: itemsToKeep,
                                emotion: emotion,
                                smartFullBody: PROMPTS.common.smartFullBodyInstruction,
                                posePreservation: PROMPTS.common.posePreservationInstruction,
                                genderInstr: this.getGenderConstraint(item!)
                            });
                            this._createJob(JobType.SMART_CLOTHES, job.imageId, {
                                name: `Poker Round ${i + 1} (Lose ${clothingItems[i]})`,
                                prompt: stepPrompt,
                                metadata: { parentJobId: job.id },
                            });
                        }
                    }
                    break;

                default:
                    if (item && item.url) {
                        const editRes = await gemini.editImage(
                            imageBase64, 
                            executionPrompt, 
                            this.aiSettings.transformationModel,
                            job.metadata?.aspectRatio, 
                            job.metadata?.quality
                        );
                        result = editRes.data;
                        executionDebug = editRes.debug;
                    }
                    break;
            }

            this.updateJobResult(job.id, result, executionDebug, executionPrompt);
            this.updateJobStatus(job.id, JobStatus.FINISHED);

            // ... (rest of runJob logic same as before)
            try {
                const parentItem = this.history.find(h => h.id === job.imageId);
                let baseName = "Image";
                if (parentItem) {
                    if (parentItem.baseFilename) {
                        baseName = parentItem.baseFilename;
                    } else {
                        baseName = parentItem.title.replace(/\.[^/.]+$/, "");
                    }
                }
                if (job.type === JobType.EXTRACT_PERSONS && parentItem?.peopleDetection?.people) {
                    const person = parentItem.peopleDetection.people[job.metadata?.personIndex || 0];
                    if (person && person.name) baseName = person.name.replace(/\s+/g, '-');
                }
                const safeBaseName = baseName.replace(/[^a-zA-Z0-9\-_]/g, '_');
                const safeJobName = (job.name || job.type).replace(/[^a-zA-Z0-9\-_]/g, '_');
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                const finalDownloadName = `${safeBaseName}_${safeJobName}_${timestamp}.png`;

                if (job.type === JobType.GENERATE_FILENAME && result && result.filename) {
                     if (job.metadata?.autoDownload) {
                         const downloadName = result.filename.endsWith('.png') ? result.filename : `${result.filename}.png`;
                         if (parentItem && parentItem.url) this.downloadBlob(parentItem.url, downloadName, job.imageId);
                     }
                }
                else if (job.attribute === JobAttribute.IMAGE && !this.autoAddToWorkspace) {
                    if (typeof result === 'string' && (result.startsWith('data:') || result.startsWith('blob:'))) {
                         this.downloadBlob(result, finalDownloadName);
                    }
                } 
                else if (job.attribute === JobAttribute.VIDEO) {
                    if (typeof result === 'string') this.downloadBlob(result, `Video_${timestamp}.mp4`);
                } else if (job.attribute === JobAttribute.MARKDOWN) {
                    const mdContent = (typeof result === 'object' && result.markdown) ? result.markdown : (typeof result === 'string' ? result : null);
                    if (mdContent) {
                        const blob = new Blob([mdContent], { type: 'text/markdown' });
                        const url = URL.createObjectURL(blob);
                        this.downloadBlob(url, `Report_${timestamp}.md`);
                        URL.revokeObjectURL(url);
                    }
                }
            } catch(e) { console.error("Auto-download failed", e); }

            if (job.attribute === JobAttribute.IMAGE) {
                if (typeof result !== 'string' || (!result.startsWith('data:image') && !result.startsWith('blob:'))) {
                    throw new Error("Job failed: No valid image data returned.");
                }
                if (job.type === JobType.GENERATE_IMAGE) {
                    this.updateHistoryItemUrl(job.imageId, result);
                    const item = this.history.find(h => h.id === job.imageId);
                    if (item) {
                        this.runGenerateFilename(item, true); 
                        this.runCountPeople(item);
                        if (job.metadata?.partyData) {
                            this._createJob(JobType.DESCRIBE_PARTY, item.id, { name: "Describe Party", metadata: { partyData: job.metadata.partyData } });
                        }
                    }
                } else {
                    if (this.autoAddToWorkspace) {
                        try {
                            const res = await fetch(result);
                            const blob = await res.blob();
                            const parentItem = this.history.find(h => h.id === job.imageId);
                            const inheritedNames = parentItem?.peopleDetection?.people.map(p => p.name).filter(n => n);
                            let newBaseName = parentItem?.baseFilename || parentItem?.title.replace(/\.[^/.]+$/, "") || "Image";
                            let newPersonData = parentItem?.peopleDetection ? JSON.parse(JSON.stringify(parentItem.peopleDetection)) : undefined;
                            if (job.type === JobType.EXTRACT_PERSONS && parentItem?.peopleDetection?.people) {
                                const pName = inheritedNames && inheritedNames.length === 1 ? inheritedNames[0] : null;
                                if (pName) newBaseName = pName.replace(/\s+/g, '-');
                            }
                            const newId = await this.addHistoryItemFromBlob(blob, parentItem?.title || "Result", `From: ${parentItem?.title || "Unknown"} (${job.name})`, 'generated', newPersonData, inheritedNames, parentItem?.id, newBaseName, parentItem?.folderPath);
                            this.deleteJob(job.id);
                            const newItem = this.history.find(h => h.id === newId);
                            if (newItem) {
                                this.runCountPeople(newItem, inheritedNames);
                                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                                const safeJobName = (job.name || job.type).replace(/[^a-zA-Z0-9\-_]/g, '_');
                                const dlName = `${newBaseName}_${safeJobName}_${timestamp}.png`;
                                this.downloadBlob(newItem.url, dlName, newId);
                            }
                        } catch (e: any) {
                            logger.log("Failed to auto-add to workspace", LogType.ERROR, e.message, LogSource.SYSTEM);
                        }
                    }
                }
            }
            else if (job.attribute === JobAttribute.MARKDOWN) {
                const mdContent = (typeof result === 'object' && result.markdown) ? result.markdown : (typeof result === 'string' ? result : null);
                if (mdContent) this.triggerMarkdownViewer(mdContent, job.name || "Report");
            }

        } catch (error: any) {
            logger.log(`Job ${job.name || job.type} failed`, LogType.ERROR, error.message, LogSource.SYSTEM);
            const debugInfo = (error as any).debug;
            if (debugInfo) this.updateJobDebug(job.id, debugInfo);
            if (this.autoRetry && job.retryCount < 2 && error.message.includes("SAFETY")) {
                 const newJob = { ...job, retryCount: job.retryCount + 1, status: JobStatus.WAITING };
                 this.jobs = this.jobs.map(j => j.id === job.id ? newJob : j);
                 this.notify();
            } else {
                this.updateJobStatus(job.id, JobStatus.FAILED, error.message);
            }
        } finally {
            this.triggerQueueProcessing();
        }
    }

    // ... (existing methods for updateJobStatus, etc.)
    private updateJobStatus(id: string, status: JobStatus, error?: string) {
        this.jobs = this.jobs.map(j => j.id === id ? { ...j, status, error, completedAt: status === JobStatus.FINISHED ? new Date() : undefined } : j);
        this.notify();
    }

    private updateJobResult(id: string, result: any, debug?: any, prompt?: string) {
        this.jobs = this.jobs.map(j => j.id === id ? { ...j, result, debug: debug || j.debug, prompt: prompt || j.prompt } : j);
        this.notify();
    }

    private updateJobDebug(id: string, debug: any) {
        this.jobs = this.jobs.map(j => j.id === id ? { ...j, debug } : j);
        this.notify();
    }

    private updateImagePeople(imageId: string, people: Person[]) {
        this.history = this.history.map(h => h.id === imageId ? { ...h, peopleDetection: { count: people.length, people } } : h);
        this.notify();
    }

    private updateHistoryItemTitle(id: string, title: string, folderPath?: string, baseFilename?: string) {
        this.history = this.history.map(h => h.id === id ? { ...h, title, folderPath, baseFilename: baseFilename || h.baseFilename, filenameGenerated: true } : h);
        this.notify();
    }
    
    private updateHistoryItemUrl(id: string, url: string) {
        this.history = this.history.map(h => h.id === id ? { ...h, url, fileDetails: { ...h.fileDetails, type: 'image/png' } as any } : h);
        this.notify();
    }

    private markAsDownloaded(id: string) {
        this.history = this.history.map(h => h.id === id ? { ...h, downloaded: true } : h);
        this.notify();
    }

    private downloadBlob(url: string, filename: string, imageId?: string) {
        if (imageId) {
            const item = this.history.find(h => h.id === imageId);
            if (item) this.markAsDownloaded(imageId);
        }
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    public addHistoryItem(file: File, origin: string) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const baseName = file.name.replace(/\.[^/.]+$/, "");
            const item: HistoryItem = {
                id: generateUUID(),
                url: e.target?.result as string,
                title: file.name,
                baseFilename: baseName,
                source: 'uploaded',
                origin,
                timestamp: new Date(),
                fileDetails: { size: file.size, type: file.type },
                jobIds: [],
                downloaded: false, 
                filenameGenerated: false
            };
            this.history = [item, ...this.history];
            this.notify();
            this.runCountPeople(item);
            if (origin && origin.startsWith("Web Drop")) {
                this.runGenerateFilename(item, true);
            }
        };
        reader.readAsDataURL(file);
    }

    public addHistoryItemFromBlob(blob: Blob, title: string, origin: string, source: 'generated' | 'uploaded' = 'generated', existingPeopleData?: any, inheritedNames?: string[], parentId?: string, baseFilename?: string, folderPath?: string): Promise<string> {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const id = generateUUID();
                const item: HistoryItem = {
                    id, parentId, url: reader.result as string, title, baseFilename: baseFilename || title.replace(/\.[^/.]+$/, ""), folderPath, source, origin, timestamp: new Date(), fileDetails: { size: blob.size, type: blob.type }, jobIds: [], peopleDetection: existingPeopleData ? JSON.parse(JSON.stringify(existingPeopleData)) : undefined, downloaded: false, filenameGenerated: false
                };
                this.history = [item, ...this.history];
                this.notify();
                if (!existingPeopleData) {
                    this.runCountPeople(item, inheritedNames);
                }
                resolve(id);
            };
            reader.readAsDataURL(blob);
        });
    }

    public handleWebImageDrop(url: string) {
        fetch(url).then(res => res.blob()).then(blob => {
            this.addHistoryItemFromBlob(blob, "Web Drop (Processing...)", "Web Drop", "uploaded").then(id => {
                const item = this.history.find(h => h.id === id);
                if (item) this.runGenerateFilename(item, true); 
            });
        }).catch(e => {
            logger.log("Failed to load web drop image", LogType.ERROR, String(e), LogSource.SYSTEM);
        });
    }

    public hideImage(id: string) {
        this.history = this.history.map(h => h.id === id ? { ...h, hidden: !h.hidden } : h);
        this.notify();
    }

    public deleteHistoryItem(id: string) {
        this.history = this.history.filter(h => h.id !== id);
        this.notify();
    }

    public promoteAllCompletedJobsGlobal() {
        const finishedJobs = this.jobs.filter(j => j.status === JobStatus.FINISHED && j.attribute === JobAttribute.IMAGE && typeof j.result === 'string' && j.result.startsWith('data:image'));
        finishedJobs.forEach(async (job) => {
            try {
                const res = await fetch(job.result);
                const blob = await res.blob();
                const parent = this.history.find(h => h.id === job.imageId);
                const inheritedNames = parent?.peopleDetection?.people.map(p => p.name).filter(n => n);
                const newBase = parent?.baseFilename || "Image";
                const newId = await this.addHistoryItemFromBlob(blob, parent?.title || "Result", "Batch Promote", "generated", parent?.peopleDetection ? JSON.parse(JSON.stringify(parent.peopleDetection)) : undefined, inheritedNames, parent?.id, newBase, parent?.folderPath);
                this.deleteJob(job.id);
                const newItem = this.history.find(h => h.id === newId);
                if (newItem) {
                    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                    const safeJobName = (job.name || job.type).replace(/[^a-zA-Z0-9\-_]/g, '_');
                    const dlName = `${newBase}_${safeJobName}_${timestamp}.png`;
                    this.downloadBlob(newItem.url, dlName, newId);
                }
            } catch (e) {
                logger.log("Failed to promote job", LogType.ERROR, String(e), LogSource.SYSTEM);
            }
        });
    }

    private _createJob(type: JobType, imageId: string, options: Partial<Job> = {}): Job {
        const job: Job = {
            id: generateUUID(), imageId, type, attribute: getJobAttribute(type), status: JobStatus.WAITING, createdAt: new Date(), retryCount: 0, ...options
        };
        this.jobs = [job, ...this.jobs];
        this.notify();
        this.triggerQueueProcessing();
        return job;
    }

    public applyToTargets(item: HistoryItem, action: (target: HistoryItem) => void) {
        if (this.useSelected && this.selectedItems.has(item.id)) {
            const targets = this.history.filter(h => this.selectedItems.has(h.id));
            targets.forEach(t => action(t));
        } else {
            action(item);
        }
    }

    private getGenderConstraint(item: HistoryItem) {
        if (!item.peopleDetection?.people) return "";
        const genders = item.peopleDetection.people.map(p => p.gender || "Unknown").join(", ");
        return fill(PROMPTS.common?.genderConstraint || "", { genderList: genders });
    }

    // ... (Job Creators mostly unchanged, but updating createSmartCropJob)

    public runGenerateFilename(item: HistoryItem, autoDownload: boolean = false, dependencies?: string[]) {
        if (autoDownload && item.downloaded && item.filenameGenerated) {
            logger.log("Skipping auto-download/filename gen", LogType.INFO, "Image already processed and downloaded", LogSource.SYSTEM);
            return;
        }
        if (item.baseFilename && item.origin !== "Web Drop" && item.origin !== "Text to Image" && autoDownload) {
             const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
             const name = `${item.baseFilename}_${timestamp}.png`;
             this.downloadBlob(item.url, name, item.id);
             return;
        }
        const context = `Original Filename: ${item.title}. Origin: ${item.origin || "Unknown"}`;
        this._createJob(JobType.GENERATE_FILENAME, item.id, { name: "Generate Filename", dependencies, metadata: { autoDownload, nameContext: context } });
    }

    public createPoseJob(item: HistoryItem, pose: string, keepBg: boolean) {
        this.applyToTargets(item, (t) => {
            const prompt = fill(PROMPTS.editing.smartPose, { theme: pose, smartFullBody: PROMPTS.common.smartFullBodyInstruction, genderInstr: this.getGenderConstraint(t) });
            this._createJob(JobType.SMART_POSE, t.id, { name: "Smart Pose", prompt, metadata: { keepBackground: keepBg } });
        });
    }

    // ... (other job creators)

    public createSmartCropJob(item: HistoryItem, box?: number[], keepBg: boolean = false, personIndex?: number) {
        if (box) {
            this.createManualCropJob(item, box);
            return;
        }

        this.applyToTargets(item, (t) => {
            // Get description if a person is selected for context
            let description = "the subject";
            if (personIndex !== undefined && t.peopleDetection?.people[personIndex]) {
                description = t.peopleDetection.people[personIndex].description;
            }

            const prompt = fill(PROMPTS.editing.smartCrop, {
                description,
                bgInstruction: keepBg ? "Maintain the original background context." : "Generate a simple studio background.",
                posePreservation: PROMPTS.common.posePreservationInstruction,
                genderInstr: this.getGenderConstraint(t)
            });
            this._createJob(JobType.SMART_CROP, t.id, { name: "Smart Crop", prompt, metadata: { keepBackground: keepBg, personIndex } });
        });
    }

    // ... (other job creators)

    public extractSpecificPerson(imageId: string, person: Person, keepBg: boolean) {
        const item = this.history.find(h => h.id === imageId);
        if (!item) return;

        // Note: box is removed from prompt because image will be cropped first in runJob
        const prompt = fill(PROMPTS.editing.extractPersonSingle, {
            description: person.description,
            bgInstr: keepBg ? "Keep the background." : "Remove the background (White/Transparent).",
            smartFullBody: PROMPTS.common.smartFullBodyInstruction
        });

        // Use '1:1' as default ratio for person extraction unless more specific calculation needed
        let extractionRatio = '1:1';
        if (person.box_2d && person.box_2d.length === 4) {
            const [ymin, xmin, ymax, xmax] = person.box_2d;
            const w = xmax - xmin;
            const h = ymax - ymin;
            extractionRatio = getClosestAspectRatio(w, h);
        }

        this._createJob(JobType.EXTRACT_PERSONS, imageId, {
            name: `Extract ${person.name || 'Person'}`,
            prompt,
            metadata: { 
                box_2d: person.box_2d, 
                keepBackground: keepBg,
                personDescription: person.description,
                personIndex: item.peopleDetection?.people.indexOf(person),
                aspectRatio: extractionRatio
            }
        });
    }

    // ... (rest of methods)
    
    public runManualExtraction(item: HistoryItem, boxes: number[][]) {
        boxes.forEach((box, i) => {
            const prompt = fill(PROMPTS.editing.extractPersonSingle, {
                description: `Person ${i+1}`,
                bgInstr: "Remove the background.",
                smartFullBody: PROMPTS.common.smartFullBodyInstruction
            });
            
            this._createJob(JobType.EXTRACT_PERSONS, item.id, {
                name: `Extract Selection ${i+1}`,
                prompt,
                metadata: { box_2d: box, keepBackground: false }
            });
        });
    }

    public createCombineJob(ids: string[], bgId: string | undefined, ratio: string | undefined, instr: string | undefined) {
        if (ids.length === 0) return;
        const prompt = instr || "Combine these images into a cohesive composition.";
        this._createJob(JobType.COMBINE_IMAGES, ids[0], { name: "Combine Images", prompt, metadata: { sourceImageIds: ids, backgroundImageId: bgId, aspectRatio: ratio } });
    }

    public createSmartClothesJob(item: HistoryItem, config: any) {
        this.applyToTargets(item, (t) => {
            let instructions = `Theme: ${config.theme}. `;
            if (config.jewelryStyle) instructions += `Jewelry Style: ${config.jewelryStyle}. `;
            if (config.propsStyle && config.propsStyle !== 'None') instructions += `Props: ${config.propsStyle}. `;
            const partsDesc: string[] = [];
            Object.entries(config.parts).forEach(([part, conf]: [string, any]) => {
                const pName = part.replace(/_/g, ' ');
                let actions = [];
                if (conf.base === 'clothe') actions.push(`clothe ${pName}`);
                if (conf.base === 'strip') actions.push(`strip/bare ${pName}`);
                if (conf.accessories.includes('jewelry')) actions.push(`add jewelry to ${pName}`);
                if (conf.accessories.includes('props')) actions.push(`add prop to ${pName}`);
                if (conf.accessories.includes('dirt')) actions.push(`add dirt/grime to ${pName}`);
                if (conf.accessories.includes('skin')) actions.push(`show skin on ${pName}`);
                if (actions.length > 0) partsDesc.push(actions.join(', '));
            });
            if (partsDesc.length > 0) instructions += `Specific Changes: ${partsDesc.join('. ')}.`;
            const prompt = fill(PROMPTS.editing.smartClothes, { specificInstructions: instructions, smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) });
            this._createJob(JobType.SMART_CLOTHES, t.id, { name: "Smart Clothes", prompt, metadata: { smartClothesConfig: config } });
        });
    }

    public createSmartEyesJob(item: HistoryItem, promptText: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartEyes, { promptText, posePreservation: PROMPTS.common.posePreservationInstruction }); this._createJob(JobType.SMART_EYES, t.id, { name: "Smart Eyes", prompt }); }); }
    public createSmartTransparencyJob(item: HistoryItem, method: string, intensity: number) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartTransparency, { method, intensity, smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.SMART_TRANSPARENCY, t.id, { name: "Transparency", prompt, metadata: { transparency: `${method} ${intensity}%` } }); }); }
    public createSmartDamageJob(item: HistoryItem, clothingDamage: string, wounds: string, filth: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartDamage, { clothingDamage, wounds, filth, smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.SMART_DAMAGE, t.id, { name: "Damage", prompt }); }); }
    public createSmartShoesJob(item: HistoryItem, shoeStyle: string, decorations: string, ankletType: string, ankletThickness: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartShoes, { shoeStyle, decorations, ankletType, ankletThickness, smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.SMART_SHOES, t.id, { name: "Shoes", prompt }); }); }
    public createSmartChainsJob(item: HistoryItem, material: string, bodyParts: string[]) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartChains, { material, bodyParts: bodyParts.join(', '), smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.SMART_CHAINS, t.id, { name: "Chains", prompt }); }); }
    public createSmartSkinJob(item: HistoryItem, skinDetails: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartSkin, { skinDetails, posePreservation: PROMPTS.common.posePreservationInstruction }); this._createJob(JobType.SMART_SKIN, t.id, { name: "Skin", prompt }); }); }
    public createSmartBodyShapeJob(item: HistoryItem, shape: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartBodyShape, { shape, smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.SMART_BODYSHAPE, t.id, { name: "Body Shape", prompt }); }); }
    
    public createSmartPartnerJob(item: HistoryItem, config: { species: string, gender: string, hairColor: string, eyeColor: string, heightDiff: string, interaction: string, adaptPose: boolean }) {
        this.applyToTargets(item, (t) => {
            const partnerDesc = `${config.gender} ${config.species}, ${config.hairColor} hair, ${config.eyeColor} eyes`;
            const prompt = fill(PROMPTS.editing.smartPartner, { partnerDesc, interaction: config.interaction, height: config.heightDiff, smartFullBody: PROMPTS.common.smartFullBodyInstruction, poseInstruction: config.adaptPose ? "ADJUST THE POSE of the main subject to naturally fit the interaction. Do NOT strictly preserve the original pose if it conflicts with the action." : PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) });
            this._createJob(JobType.SMART_PARTNER, t.id, { name: "Smart Partner", prompt, metadata: { partnerConfig: config } });
        });
    }

    public createSmartAspectRatioJob(item: HistoryItem, width: number, height: number, position: string = "Center") {
        this.applyToTargets(item, (t) => {
            const ratioString = `${width}:${height}`;
            const prompt = fill(PROMPTS.editing.smartAspectRatio, { ratio: ratioString, positionInstruction: `Place the original subject at the ${position} of the new expanded frame.`, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) });
            this._createJob(JobType.SMART_ASPECT_RATIO, t.id, { name: `Aspect Ratio ${ratioString}`, prompt, metadata: { aspectRatio: ratioString } });
        });
    }

    public createClearAudienceJob(item: HistoryItem) {
        this.applyToTargets(item, (t) => {
            const person = t.peopleDetection?.people[0];
            const description = person ? person.description : "the main subject";
            const prompt = fill(PROMPTS.editing.clearAudience, {
                description,
                genderInstr: this.getGenderConstraint(t)
            });
            this._createJob(JobType.CLEAR_AUDIENCE, t.id, { name: "Clear Audience", prompt });
        });
    }

    public createSmartFillJob(item: HistoryItem, material: string, height: number) {
        this.applyToTargets(item, (t) => {
            let heightDesc = "Puddle / Feet";
            if (height < 30) heightDesc = "Ankle Deep";
            else if (height < 50) heightDesc = "Knee Deep";
            else if (height < 90) heightDesc = "Waist Deep";
            else if (height < 130) heightDesc = "Chest Deep";
            else heightDesc = "Shoulder Deep";

            const prompt = fill(PROMPTS.editing.smartFill, {
                material,
                height,
                heightDesc,
                posePreservation: PROMPTS.common.posePreservationInstruction,
                genderInstr: this.getGenderConstraint(t)
            });
            
            this._createJob(JobType.SMART_FILL, t.id, { 
                name: `Smart Fill (${material})`, 
                prompt, 
                metadata: { floodConfig: { material, height } } 
            });
        });
    }

    public createSmartUndressJob(item: HistoryItem, config: { removedItems: string[], extraItems: string[], location: string }) {
        this.applyToTargets(item, (t) => {
            // Safe prompt construction
            const outfitDescription = config.removedItems.length > 0 
                ? "Appropriate Beachwear or Athleisure" // Safe default if "removing" items
                : "The subject's existing attire"; // If nothing removed, just changing context

            const removedStr = config.removedItems.length > 0 ? `Removed items: ${config.removedItems.join(", ")}.` : "";
            const extraStr = config.extraItems.length > 0 ? `Additional items: ${config.extraItems.join(", ")}.` : "";

            const prompt = fill(PROMPTS.editing.smartUndress, {
                outfitDescription,
                removedItems: removedStr,
                extraItems: extraStr,
                location: config.location,
                smartFullBody: PROMPTS.common.smartFullBodyInstruction,
                genderInstr: this.getGenderConstraint(t)
            });
            this._createJob(JobType.SMART_UNDRESS, t.id, { name: "Smart Undress", prompt });
        });
    }

    public createSmartStripJob(item: HistoryItem) {
        this.applyToTargets(item, (t) => {
            const prompt = fill(PROMPTS.editing.smartClothes, {
                specificInstructions: "Remove one random piece of outer clothing. Maintain modesty with appropriate undergarments if necessary.",
                smartFullBody: PROMPTS.common.smartFullBodyInstruction,
                posePreservation: PROMPTS.common.posePreservationInstruction,
                genderInstr: this.getGenderConstraint(t)
            });
            this._createJob(JobType.SMART_CLOTHES, t.id, {
                name: "Smart Strip",
                prompt,
                metadata: { smartClothesConfig: { theme: "Strip", parts: {} } }
            });
        });
    }
    
    // ... rest of class methods are maintained as is
    public createRotationJob(item: HistoryItem, y: number, p: number, k: boolean) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartRotation, { smartFullBody: PROMPTS.common.smartFullBodyInstruction, genderInstr: this.getGenderConstraint(t) }) + ` Rotation Angle: Yaw ${y}, Pitch ${p}.`; this._createJob(JobType.SMART_ROTATE, t.id, { name: "Rotate", prompt, metadata: { rotationYaw: y, rotationPitch: p, keepBackground: k } }); }); }
    public createChangeBackgroundJob(item: HistoryItem, bg: string, isUp: boolean, upId?: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartBackground, { theme: bg, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.CHANGE_BACKGROUND, t.id, { name: "Background", prompt, metadata: { isUpload: isUp, backgroundImageId: upId } }); }); }
    public createChangeClothesJob(item: HistoryItem, c: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartClothes, { specificInstructions: c, smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.CHANGE_CLOTHES, t.id, { name: "Clothes", prompt }); }); }
    public createChangeSpeciesJob(item: HistoryItem, s: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartSpecies, { species: s, specificInstruction: "", smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.CHANGE_SPECIES, t.id, { name: "Species", prompt }); }); }
    public createChangeHairJob(item: HistoryItem, h: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartHair, { style: h, posePreservation: PROMPTS.common.posePreservationInstruction }); this._createJob(JobType.CHANGE_HAIR, t.id, { name: "Hair", prompt }); }); }
    public createChangeLightingJob(item: HistoryItem, l: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartLighting, { theme: l, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.CHANGE_LIGHTING, t.id, { name: "Lighting", prompt }); }); }
    public createChangeAgeJob(item: HistoryItem, a: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.changeAge, { age: a, posePreservation: PROMPTS.common.posePreservationInstruction }); this._createJob(JobType.CHANGE_AGE, t.id, { name: "Age", prompt }); }); }
    public createSmartContrastJob(item: HistoryItem, v: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartContrast, { style: v }); this._createJob(JobType.SMART_CONTRAST, t.id, { name: "Contrast", prompt }); }); }
    public createChangeExpressionJob(item: HistoryItem, v: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.changeExpression, { expression: v, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.CHANGE_EXPRESSION, t.id, { name: "Expression", prompt }); }); }
    public createChangeStyleJob(item: HistoryItem, v: string) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.changeStyle, { style: v, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.CHANGE_STYLE, t.id, { name: "Style", prompt }); }); }
    public createSmartUpscaleJob(item: HistoryItem) { this.applyToTargets(item, (t) => this._createJob(JobType.UPSCALE, t.id, { name: "Upscale", prompt: "Upscale this image to high resolution. Enhance details and sharpen edges while maintaining original composition." })); }
    public createUpscaleJob(item: HistoryItem) { this.createSmartUpscaleJob(item); }
    public createCustomPromptJob(item: HistoryItem, p: string) { this.applyToTargets(item, (t) => this._createJob(JobType.CUSTOM_PROMPT, t.id, { name: "Custom", prompt: p })); }
    public handleDrawResult(id: string, url: string, remove: boolean) { }
    public createFixPersonJob(item: HistoryItem) { this.applyToTargets(item, (t) => this._createJob(JobType.SMART_CLEANUP, t.id, { name: "Fix Person", prompt: PROMPTS.editing.fixPerson })); }
    public createSmartTopicJob(item: HistoryItem, t: string, c: string, d?: string) { this.applyToTargets(item, (target) => { const prompt = fill(PROMPTS.editing.smartTopic, { topic: t, description: d || "", clothingInstruction: c, smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(target) }); this._createJob(JobType.SMART_TOPIC, target.id, { name: "Topic", prompt, metadata: { topicDescription: d, clothingDescription: c } }); }); }
    public createPortraitJob(item: HistoryItem, c: any) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.portrait, { framing: c.framing, angle: c.angle, expression: c.expression, hairColor: c.hairColor, eyeColor: c.eyeColor, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.GENERATE_PORTRAIT, t.id, { name: "Portrait", prompt, metadata: { portraitConfig: c, aspectRatio: '1:1' } }); }); }
    public createComicJob(item: HistoryItem, c: any) { this.applyToTargets(item, (t) => { const personName = getMainPersonName(t) || "The Hero"; const commonPrompt = fill(PROMPTS.editing.comicCommon, { name: personName, style: c.style, tone: c.tone, genderInstr: this.getGenderConstraint(t) }); if (c.mode === 'single') { const prompt = fill(PROMPTS.editing.comicSingle, { commonPrompt }); this._createJob(JobType.GENERATE_COMIC, t.id, { name: "Comic (Single)", prompt, metadata: { comicMode: 'single', aspectRatio: '1:1' } }); } else { const prompt = fill(PROMPTS.editing.comicSingle, { commonPrompt }); this._createJob(JobType.GENERATE_COMIC, t.id, { name: "Comic (Multi - Fallback)", prompt, metadata: { comicMode: 'multi', aspectRatio: '1:1' } }); } }); }
    public createVideoGenerationJob(item: HistoryItem, p: string, r: string, a: boolean) { this._createJob(JobType.GENERATE_VIDEO, item.id, { name: "Video", prompt: p, metadata: { videoConfig: { resolution: r as '720p'|'1080p', model: 'veo-3.1-generate-preview' } } }); }
    public runGeneratePersona(item: HistoryItem) { const prompt = fill(PROMPTS.analysis.generatePersona, { exclusionList: nameService.getUsedNames().join(', ') }); this._createJob(JobType.GENERATE_PERSONA, item.id, { name: "Persona", prompt }); }
    public createCharacterOverviewJob(item: HistoryItem) { this._createJob(JobType.COMBINE_CHARACTER_SHEET, item.id, { name: "Character Sheet", prompt: "Generate character sheet composition." }); }
    public runGenerateStory(item: HistoryItem) { const prompt = PROMPTS.analysis.generateStory; this._createJob(JobType.GENERATE_STORY, item.id, { name: "Story", prompt }); }
    public createTitleJob(item: HistoryItem) { this.applyToTargets(item, (t) => { const name = getMainPersonName(t) || "The Protagonist"; const prompt = fill(PROMPTS.editing.bookTitle, { name, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.GENERATE_TITLE, t.id, { name: "Title", prompt, metadata: { aspectRatio: '9:16' } }); }); }
    public createMakeDecentJob(item: HistoryItem) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.makeDecent, { posePreservation: PROMPTS.common.posePreservationInstruction }); this._createJob(JobType.MAKE_DECENT, t.id, { name: "Make Decent", prompt }); }); }
    public createManualCropJob(item: HistoryItem, box: number[]) { this._createJob(JobType.SAVE_CROP, item.id, { name: "Manual Crop", prompt: "Crop Selection", metadata: { box_2d: box } }); }
    public retryJob(job: Job) { const newId = generateUUID(); const newJob: Job = { ...job, id: newId, status: JobStatus.WAITING, createdAt: new Date(), startedAt: undefined, completedAt: undefined, result: undefined, error: undefined, retryCount: (job.retryCount || 0) + 1 }; this.jobs = this.jobs.map(j => { if (j.dependencies && j.dependencies.includes(job.id)) { return { ...j, dependencies: j.dependencies.map(d => d === job.id ? newId : d) }; } return j; }); this.jobs = this.jobs.filter(j => j.id !== job.id); this.jobs = [newJob, ...this.jobs]; this.notify(); this.triggerQueueProcessing(); }
    public cancelJob(job: Job) { this.updateJobStatus(job.id, JobStatus.CANCELLED); }
    public deleteJob(id: string) { this.jobs = this.jobs.filter(j => j.id !== id); this.notify(); }
    public deleteJobsByStatus(status: JobStatus) { this.jobs = this.jobs.filter(j => j.status !== status); this.notify(); if (status === JobStatus.RUNNING || status === JobStatus.WAITING) { this.triggerQueueProcessing(); } }
    public promoteJob(job: Job) { if (job.status === JobStatus.FINISHED && typeof job.result === 'string' && job.result.startsWith('data:image')) { fetch(job.result).then(res => res.blob()).then(blob => { const parent = this.history.find(h => h.id === job.imageId); this.addHistoryItemFromBlob(blob, `Result ${job.name || job.type}`, "Promoted Job", 'generated', undefined, undefined, parent?.id).then(id => { const newItem = this.history.find(h => h.id === id); if (newItem) this.runGenerateFilename(newItem, false); this.deleteJob(job.id); }); }); } }
    public runSafetyCheck(item: HistoryItem) { this._createJob(JobType.SAFETY_CHECK, item.id, { name: "Safety Check", prompt: PROMPTS.analysis.safetyCheckReport }); }
    public runDetectStyle(item: HistoryItem) { this._createJob(JobType.DETECT_STYLE, item.id, { name: "Detect Style", prompt: PROMPTS.analysis.detectStyle }); }
    public runDescribeImage(item: HistoryItem) { const prompt = fill(PROMPTS.analysis.describeImage, { title: item.title }); this._createJob(JobType.DESCRIBE_IMAGE, item.id, { name: "Describe", prompt }); }
    public runFullVisionAnalysis(item: HistoryItem) { this._createJob(JobType.FULL_VISION_ANALYSIS, item.id, { name: "Vision Analysis", prompt: PROMPTS.analysis.fullVisionAnalysis }); }
    public runExplainFailures(item: HistoryItem) { this._createJob(JobType.EXPLAIN_FAILURES, item.id, { name: "Explain Failures" }); }
    public createSDPromptJob(item: HistoryItem, mode: string) { const prompt = fill(PROMPTS.analysis.sdPromptNatural, { mode, instructions: "Generate a detailed prompt." }); this._createJob(JobType.GENERATE_STABLE_DIFFUSION_PROMPT, item.id, { name: "SD Prompt", prompt }); }
    public createPromptGenerationJob(item: HistoryItem, config: { generator: string, backgroundMode: string, clothingMode: string, explicitMode: string, style: string, armpitHair?: string, pubicHair?: string }) { const prompt = fill(PROMPTS.analysis.universalPromptGenerator, config); this._createJob(JobType.GENERATE_STABLE_DIFFUSION_PROMPT, item.id, { name: "Generate Prompt", prompt, metadata: { nameContext: `Target: ${config.generator}` } }); }
    public runCountPeople(item: HistoryItem, knownNames?: string[]): string { const knownNamesText = knownNames && knownNames.length > 0 ? `Identify these people if present: ${knownNames.join(', ')}. Maintain consistency.` : "Assign names based on appearance."; const prompt = fill(PROMPTS.analysis.countPeople, { suggestionText: knownNamesText, exclusionList: nameService.getUsedNames().join(', ') }); const job = this._createJob(JobType.COUNT_PEOPLE, item.id, { prompt: prompt, priority: 100, metadata: { suggestedNames: knownNames } }); return job.id; }
    public runMirrorJob(item: HistoryItem) { this._createJob(JobType.MIRROR_IMAGE, item.id, { name: "Mirror", prompt: "Mirror" }); }
    public retryAllFailedJobs(imageId: string) { this.jobs.filter(j => j.imageId === imageId && j.status === JobStatus.FAILED).forEach(j => this.retryJob(j)); }
    public removeFailedJobsForImage(imageId: string) { this.jobs = this.jobs.filter(j => !(j.imageId === imageId && j.status === JobStatus.FAILED)); this.notify(); }
    public cancelJobsForImage(imageId: string) { this.jobs.filter(j => j.imageId === imageId && (j.status === JobStatus.RUNNING || j.status === JobStatus.WAITING)).forEach(j => this.cancelJob(j)); }
    public createSuggestVideoPromptJob(item: HistoryItem) { this._createJob(JobType.SUGGEST_VIDEO_PROMPT, item.id, { name: "Suggest Video", prompt: PROMPTS.analysis.suggestVideo }); }
    public createSmartCleanupJob(item: HistoryItem) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartTextRemoval, { posePreservation: PROMPTS.common.posePreservationInstruction }); this._createJob(JobType.SMART_CLEANUP, t.id, { name: "Cleanup", prompt }); }); }
    public toggleImageSelection(id: string) { if (this.selectedItems.has(id)) this.selectedItems.delete(id); else this.selectedItems.add(id); this.notify(); }
    public toggleUseSelected() { this.useSelected = !this.useSelected; this.notify(); }
    public toggleAutoRetry() { this.autoRetry = !this.autoRetry; this.notify(); }
    public toggleAutoAddToWorkspace() { this.autoAddToWorkspace = !this.autoAddToWorkspace; this.notify(); }
    public triggerMarkdownViewer(content: string, title: string) { this.markdownEvent = { content, title }; this.notify(); }
    public clearMarkdownEvent() { this.markdownEvent = null; this.notify(); }
    public clearPromptResultEvent() { this.promptResultEvent = null; this.notify(); }
    public prioritizeJob(id: string) { this.jobs = this.jobs.map(j => j.id === id ? { ...j, priority: 99 } : j); this.triggerQueueProcessing(); }
    public updatePersonDetails(id: string, idx: number, data: any) { const item = this.history.find(h => h.id === id); if (item && item.peopleDetection && item.peopleDetection.people[idx]) { Object.assign(item.peopleDetection.people[idx], data); this.notify(); } }
    public runCharacterAnalysis(item: HistoryItem, idx: number, type: JobType) { this._createJob(type, item.id, { name: type, metadata: { personIndex: idx } }); }
    public runFullCharacterAnalysis(item: HistoryItem, idx: number) { [JobType.ANALYZE_PHYSICAL, JobType.ANALYZE_MENTAL, JobType.ANALYZE_SPIRITUAL, JobType.ANALYZE_POSSESSIONS, JobType.GENERATE_PERSON_BACKSTORY, JobType.ANALYZE_RPG_STATS, JobType.ANALYZE_SKILLS, JobType.ANALYZE_SOCIAL].forEach(type => { this.runCharacterAnalysis(item, idx, type); }); }
    public createRenderCharacterSheetJob(item: HistoryItem, person: Person) { this._createJob(JobType.RENDER_CHARACTER_SHEET, item.id, { name: "Render Sheet", prompt: "Render" }); }
    public updateConfiguration(config: any) { this.transformations = config.transformations; this.concurrencyLimit = config.concurrencyLimit; this.freeTierMode = config.freeTierMode; this.aiSettings = config.aiSettings; storageService.saveConfig(config); this.notify(); }
    public importConfig(json: any, name: string) { if (json.transformations) this.transformations = json.transformations; this.notify(); }
    public generateNewImage(prompt: string, negative?: string, gender?: string, partyData?: PartyMemberConfig[]) { const imageId = generateUUID(); const placeholderItem: HistoryItem = { id: imageId, url: "", title: "Generating...", source: 'generated', origin: "Text to Image", timestamp: new Date(), fileDetails: { size: 0, type: 'image/png' }, jobIds: [], downloaded: false, filenameGenerated: false }; this.history = [placeholderItem, ...this.history]; this.notify(); const job: Job = { id: generateUUID(), imageId: imageId, type: JobType.GENERATE_IMAGE, attribute: JobAttribute.IMAGE, status: JobStatus.WAITING, createdAt: new Date(), prompt, metadata: { negativePrompt: negative, partyData, nameContext: `Prompt: ${prompt}` }, retryCount: 0 }; this.jobs = [job, ...this.jobs]; this.notify(); this.triggerQueueProcessing(); }
    public createSmartStripPokerJob(item: HistoryItem) { this.applyToTargets(item, (t) => { this._createJob(JobType.SMART_STRIP_POKER, t.id, { name: "Smart Strip Poker", prompt: "Analyze and generate strip poker steps." }); }); }
    public createSmartPhotoJob(item: HistoryItem) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartPhoto, { smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.SMART_PHOTO, t.id, { name: "Smart Photo", prompt }); }); }
    public createSmartEngraveJob(item: HistoryItem) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartEngrave, { smartFullBody: PROMPTS.common.smartFullBodyInstruction, posePreservation: PROMPTS.common.posePreservationInstruction }); this._createJob(JobType.SMART_ENGRAVE, t.id, { name: "Engrave", prompt }); }); }
    public createSmartTextRemovalJob(item: HistoryItem) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartTextRemoval, { posePreservation: PROMPTS.common.posePreservationInstruction }); this._createJob(JobType.SMART_TEXT_REMOVAL, t.id, { name: "Text Removal", prompt }); }); }
    public createSmartMirrorJob(item: HistoryItem) { this.applyToTargets(item, (t) => { const prompt = fill(PROMPTS.editing.smartMirror, { posePreservation: PROMPTS.common.posePreservationInstruction, genderInstr: this.getGenderConstraint(t) }); this._createJob(JobType.SMART_MIRROR, t.id, { name: "Smart Mirror", prompt }); }); }
}

export const jobService = new JobService();