
export enum LogType {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ERROR = 'ERROR'
}

export enum LogSource {
  SYSTEM = 'System',
  GEMINI = 'Gemini',
  IMAGEN = 'Imagen',
  VEO = 'Veo'
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: LogType;
  source: LogSource;
  details?: string;
}

export interface SDResult {
  positive: string;
  negative: string;
}

export enum ModelType {
  GEMINI_FLASH = 'gemini-2.5-flash-image',
  GEMINI_PRO = 'gemini-3-pro-image-preview',
  IMAGEN = 'imagen-4.0-generate-001',
  VEO_FAST = 'veo-3.1-fast-generate-preview',
  VEO_PRO = 'veo-3.1-generate-preview'
}

export enum JobStatus {
  WAITING = 'Waiting',
  RUNNING = 'Running',
  FINISHED = 'Finished',
  FAILED = 'Failed',
  DEAD = 'Dead',
  CANCELLED = 'Cancelled'
}

export enum JobAttribute {
    DATA = 'Data', // Generates data inherited by other jobs
    IMAGE = 'Image', // Generates images, adds to workspace, auto-download
    VIDEO = 'Video', // Generates video, auto-download, no workspace
    MARKDOWN = 'Full Markdown', // Generates .md, auto-download, opens dialog
    JSON = 'JSON', // Character sheet data, internal use, no download
    TEXT = 'Text' // Plain text, download if > 100 words
}

export enum JobType {
  SAFETY_CHECK = 'Safety Check',
  DETECT_STYLE = 'Detect Style',
  COUNT_PEOPLE = 'Count People',
  GENERATE_FILENAME = 'Generate Filename',
  DESCRIBE_IMAGE = 'Describe Image',
  FULL_VISION_ANALYSIS = 'Vision Analysis',
  GENERATE_STORY = 'Generate Story',
  GENERATE_PERSONA = 'Generate Persona',
  EXTRACT_PERSONS = 'Extract Persons',
  TRANSFORM_IMAGE = 'Transform Image',
  SAVE_CROP = 'Save Crop',
  COMBINE_IMAGES = 'Combine Images',
  GENERIC_GENERATE = 'Generate Image',
  GENERATE_IMAGE = 'Generate Image',
  MIRROR_IMAGE = 'Mirror Image',
  SOURCE_IMAGE = 'Source Image',
  MODIFY_POSE = 'Modify Pose',
  SMART_POSE = 'Smart Pose',
  ROTATE_SUBJECT = 'Rotate Subject',
  SMART_ROTATE = 'Smart Rotate',
  SMART_ASPECT_RATIO = 'Smart Aspect Ratio',
  EXTRACT_BACKGROUND = 'Extract Background', 
  EXTRACT_BACKGROUND_DATA = 'Save Background Data', 
  CHANGE_BACKGROUND = 'Change Background',
  APPLY_BACKGROUND_DATA = 'Load Background Data',
  CHANGE_CLOTHES = 'Change Clothes',
  SMART_CLOTHES = 'Smart Clothes',
  CHANGE_SPECIES = 'Change Species',
  CHANGE_HAIR = 'Change Hair',
  CHANGE_LIGHTING = 'Change Lighting',
  SMART_LIGHTING = 'Smart Lighting',
  CHANGE_AGE = 'Change Age',
  CUSTOM_PROMPT = 'Custom Prompt',
  FULL_BODY = 'Full Body',
  UPSCALE = 'Upscale Image',
  SMART_CROP = 'Smart Crop (Zoom)',
  GENERATE_STABLE_DIFFUSION_PROMPT = 'Generate Prompt',
  BARE_ALL = 'Bare All',
  EXTRACT_POSE = 'Save Pose',
  APPLY_POSE = 'Apply Pose',
  EXTRACT_CLOTHES = 'Save Clothes',
  APPLY_CLOTHES = 'Apply Clothes',
  EXTRACT_HAIR = 'Save Hair',
  APPLY_HAIR = 'Apply Hair',
  EXTRACT_HEAD = 'Save Head',
  APPLY_HEAD = 'Apply Head',
  EXTRACT_PERSON_DATA = 'Save Person Body',
  APPLY_PERSON_DATA = 'Apply Person Body',
  GENERATE_VIDEO = 'Generate Video',
  SUGGEST_VIDEO_PROMPT = 'Suggest Video Prompt',
  REMOVE_ARTIFACTS = 'Remove Artifacts',
  APPLY_CLOTHES_DATA = 'Apply Clothes Data',
  APPLY_POSE_DATA = 'Apply Pose Data',
  APPLY_HAIR_DATA = 'Apply Hair Data',
  APPLY_HEAD_DATA = 'Apply Head Data',
  APPLY_PERSON_DATA_OBJ = 'Apply Person Data',
  SMART_PERSONS = 'Smart Persons',
  SMART_CONTRAST = 'Smart Contrast',
  SMART_CLEANUP = 'Smart Cleanup',
  SMART_SPECIES = 'Smart Species',
  SMART_SKIN = 'Smart Skin',
  SMART_HAIR = 'Smart Hair',
  SMART_PHOTO = 'Smart Photo',
  SMART_ENGRAVE = 'Smart Engrave',
  SMART_EYES = 'Smart Eyes',
  SMART_TRANSPARENCY = 'Smart Transparency',
  SMART_BODYSHAPE = 'Smart Body Shape',
  GENERATE_PORTRAIT = 'Generate Portrait',
  CHANGE_EXPRESSION = 'Change Expression',
  SMART_TOPIC = 'Smart Topic',
  SMART_FULL_BODY_ZOOM = 'Smart Full Body',
  MAKE_DECENT = 'Make Decent',
  COMBINE_CHARACTER_SHEET = 'Character Overview',
  GENERATE_COMIC = 'Generate Comic',
  GENERATE_TITLE = 'Generate Book Title',
  RENDER_CHARACTER_SHEET = 'Render Character Sheet',
  DESCRIBE_PARTY = 'Describe Party',
  EXPLAIN_FAILURES = 'Explain Failures',
  
  // New Jobs
  SMART_UNDRESS = 'Smart Undress',
  SMART_STRIP_POKER = 'Smart Strip Poker',
  SMART_DAMAGE = 'Smart Damage',
  SMART_SHOES = 'Smart Shoes',
  SMART_CHAINS = 'Smart Chains',
  CHANGE_STYLE = 'Change Style',
  SMART_PARTNER = 'Smart Partner',
  CLEAR_AUDIENCE = 'Clear Audience',
  SMART_FILL = 'Smart Fill',
  
  // Smart Image Menu
  SMART_UPSCALE = 'Smart Upscale',
  SMART_TEXT_REMOVAL = 'Smart Text Removal',
  SMART_MIRROR = 'Smart Mirror',
  
  // Character Sheet Jobs
  ANALYZE_PHYSICAL = 'Analyze Physical',
  ANALYZE_MENTAL = 'Analyze Mental',
  ANALYZE_SPIRITUAL = 'Analyze Spiritual',
  ANALYZE_POSSESSIONS = 'Analyze Possessions',
  GENERATE_PERSON_BACKSTORY = 'Generate Person Story',
  ANALYZE_RPG_STATS = 'Analyze RPG Stats',
  ANALYZE_SKILLS = 'Analyze Skills',
  ANALYZE_SOCIAL = 'Analyze Social Relations'
}

export type BodyPart = 'head' | 'torso' | 'left_arm' | 'right_arm' | 'left_leg' | 'right_leg' | 'feet' | 'full_body';

export interface BodyPartConfig {
    option?: string;
    additionalPrompt?: string;
}

export interface FullBodyConfig {
    clothingStyle?: string;
    clothingItems: string[];
}

export interface BackgroundConfig {
    mode: 'keep' | 'remove' | 'replace';
    prompt?: string;
}

export interface TransformationStats {
    usageCount: number;
    failureCount: number;
}

export interface Transformation {
  id: string;
  name: string;
  enabled: boolean;
  applyToStyle: string[];
  outputStyle: string[];
  setting?: string;
  parts: Record<BodyPart, BodyPartConfig>;
  fullBody: FullBodyConfig;
  background: BackgroundConfig;
  species?: string;
  animal?: string;
  objectItem?: string;
  gender?: string;
  hairStyle?: string;
  hairColor?: string;
  skinColor?: string;
  eyeColor?: string;
  pose?: string;
  restraints?: string[];
  location?: string;
  sceneElements?: {
      animals?: string[];
      plants?: string[];
      objects?: string[];
  };
  cameraPosition?: string;
  weather?: string;
  mood?: string;
  timeOfDay?: string;
  extraEffects?: string[];
  aspectRatio?: string;
  lineArtStyle?: string;
  realismStyle?: string;
  quality?: 'Standard' | '2K' | '4K';
  transparency?: string;
  stats?: TransformationStats;
  isRandom?: boolean;
}

export interface PartyMemberConfig {
    class: string;
    species: string;
    gender: string;
    wealth: string;
}

export interface Job {
  id: string;
  imageId: string;
  type: JobType;
  attribute: JobAttribute;
  name?: string;
  prompt?: string;
  status: JobStatus;
  priority?: number;
  result?: any;
  error?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  retryCount: number;
  dependencies?: string[];
  hidden?: boolean;
  debug?: {
    request: any;
    response: any;
  };
  metadata?: {
    parentJobId?: string; // Tracks if this is a child job
    batchMode?: boolean;
    personIndex?: number;
    personDescription?: string;
    box_2d?: number[];
    transformation?: Transformation;
    sourceImageId?: string;
    sourceImageIds?: string[];
    backgroundImageId?: string;
    backgroundDescription?: string;
    isUpload?: boolean;
    aspectRatio?: string;
    skipCount?: boolean;
    additionalInstructions?: string;
    poseCommand?: string;
    rotationYaw?: number;
    rotationPitch?: number;
    extractFilter?: 'all' | 'men' | 'women' | 'other';
    keepBackground?: boolean;
    targetGender?: 'male' | 'female' | 'original';
    clothingDescription?: string;
    speciesDescription?: string;
    hairDescription?: string;
    lightingDescription?: string;
    ageDescription?: string;
    modelUsed?: string;
    poseData?: any;
    clothesData?: any;
    hairData?: any;
    headData?: any;
    backgroundData?: any;
    personData?: any;
    safetyFixApplied?: boolean;
    autoSanitizeOnRetry?: boolean;
    transparency?: string;
    topicDescription?: string;
    sdMode?: 'Full' | 'Dressed' | 'Bare' | 'WAN' | 'WAN (bare)' | 'Imagen' | 'Designer';
    videoConfig?: {
        resolution: '720p' | '1080p';
        model: 'veo-3.1-fast-generate-preview' | 'veo-3.1-generate-preview';
    };
    negativePrompt?: string;
    quality?: 'Standard' | '2K' | '4K';
    smartClothesConfig?: {
        parts: Record<string, any>; 
        theme: string;
    };
    portraitConfig?: {
        framing: string;
        angle: string;
        hairColor: string;
        eyeColor: string;
        expression: string;
    };
    suggestedNames?: string[];
    sheetMode?: 'row' | 'column' | 'final' | 'grid_3_rows';
    characterSheetPart?: string;
    characterSheetAngle?: string;
    originalImageId?: string;
    comicMode?: 'single' | 'multi';
    partyData?: PartyMemberConfig[];
    nameContext?: string;
    autoDownload?: boolean;
    partnerConfig?: {
        species: string;
        gender: string;
        hairColor: string;
        eyeColor: string;
        heightDiff: string;
        interaction: string;
    };
    floodConfig?: {
        material: string;
        height: number;
    };
  };
}

export interface RPGStats {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
}

export interface SkillEntry {
    name: string;
    attribute: string; // e.g. "DEX", "INT"
    level: number;
}

export interface SocialRelations {
    family: string[];
    friends: string[];
    enemies: string[];
}

export interface CharacterPhysical {
    height_build: string;
    hair: string;
    eyes: string;
    skin: string;
    distinctive_features: string[];
    clothing_style: string;
}

export interface CharacterMental {
    personality_archetype: string;
    emotional_state: string;
    social_alignment: string; // e.g. "Chaotic Good"
    advantages: string[]; // GURPS style
    disadvantages: string[]; // GURPS style
    quirks: string[]; // GURPS style
}

export interface CharacterSpiritual {
    belief_system: string;
    karma: string;
    spirit_animal_totem: string;
    soul_description: string;
}

export interface CharacterBackstory {
    origin_place: string;
    key_life_event: string;
    current_motivation: string;
    secret: string;
    short_biography: string;
}

export interface CharacterPossessions {
    equipped_items: string[];
    carried_inventory: string[];
}

export interface Person {
    description: string;
    box_2d: number[];
    age: number;
    gender?: 'Male' | 'Female' | 'Unknown';
    name?: string;
    
    // Structured Data
    physicalAttributes?: CharacterPhysical;
    mentalAttributes?: CharacterMental;
    spiritualAttributes?: CharacterSpiritual;
    possessions?: CharacterPossessions;
    backstory?: CharacterBackstory;
    rpgStats?: RPGStats;
    skills?: SkillEntry[];
    social?: SocialRelations;
}

export interface HistoryItem {
  id: string;
  parentId?: string; // Link to the source image this was generated from
  url: string;
  title: string;
  baseFilename?: string; // The persistent filename stem (without extension, usually)
  source: 'uploaded' | 'generated';
  origin?: string;
  originJobName?: string;
  model?: string;
  prompt?: string;
  timestamp: Date;
  hidden?: boolean;
  isBackground?: boolean;
  fileDetails?: {
    size: number;
    type: string;
    width?: number;
    height?: number;
  };
  jobIds: string[];
  detectedStyle?: string;
  peopleDetection?: {
      count: number;
      people: Person[];
  };
  folderPath?: string;
  filenameGenerated?: boolean;
  downloaded?: boolean;
  actionStats?: Record<string, number>;
}
