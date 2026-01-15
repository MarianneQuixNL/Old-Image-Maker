
import { BACKGROUND_CATEGORIES } from '../constants/backgroundOptions';
import { BODY_SHAPE_CATEGORIES } from '../constants/bodyShapeOptions';
import { 
    CLOTHING_BY_SETTING, BARE_COVERAGE_OPTIONS, GENDERED_CLOTHING_OPTIONS, 
    ARTISTIC_COVERAGE_LIST, updateClothingDerived 
} from '../constants/clothingOptions';
import { CONTRAST_CATEGORIES } from '../constants/contrastOptions';
import { EYE_OPTIONS, updateEyeDerived } from '../constants/eyeOptions';
import { 
    CLASS_HIERARCHY, SPECIES_HIERARCHY, LOCATION_HIERARCHY, 
    ATMOSPHERE_HIERARCHY, INTERACTION_HIERARCHY 
} from '../constants/generationPresets';
import { HAIR_CATEGORIES, updateHairDerived } from '../constants/hairOptions';
import { LIGHTING_CATEGORIES } from '../constants/lightingOptions';
import { PARTY_PRESETS } from '../constants/partyPresets';
import { PERSON_THEMES } from '../constants/personThemes';
import { FRAMING_OPTIONS, PORTRAIT_EXPRESSIONS } from '../constants/portraitOptions';
import { POSE_CATEGORIES } from '../constants/poseOptions';
import { SKIN_OPTIONS } from '../constants/skinOptions';
import { SMART_CLOTHES_THEMES } from '../constants/smartClothesThemes';
import { SPECIES_CATEGORIES } from '../constants/speciesOptions';
import { TRANSPARENCY_METHODS } from '../constants/transparencyOptions';
import { 
    JEWELRY_STYLES, PROP_STYLES, DIRT_TYPES, SKIN_MARKING_STYLES, 
    SETTINGS_CATEGORIES, CAMERA_POSITIONS, BODY_SURFACE_OPTIONS, BODY_PART_OPTIONS,
    STYLE_OPTIONS, ASPECT_RATIOS, TIME_OPTIONS, WEATHER_OPTIONS, MOOD_OPTIONS,
    GENDER_OPTIONS, ANIMALS_CATEGORIES, OBJECTS_CATEGORIES,
    HAIR_STYLES_NESTED, HAIR_COLORS_NESTED, SKIN_COLORS, EYE_COLORS_NESTED,
    RESTRAINT_OPTIONS, EXTRA_EFFECT_OPTIONS, TRANSPARENCY_OPTIONS,
    updateDerivedTransformationOptions
} from '../constants/transformationOptions';
import { FLOOD_OPTIONS } from '../constants/floodOptions';
import { CLOTHING_PILE_OPTIONS } from '../constants/clothingPileOptions';
import { topicService } from './topicService';
import { nameService } from './nameService';

const load = async (filename: string, target?: any) => {
    try {
        const response = await fetch(`/${filename}`);
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        const json = await response.json();
        
        if (target) {
            if (Array.isArray(target) && Array.isArray(json)) {
                target.length = 0;
                target.push(...json);
            } else if (target && typeof target === 'object' && json && typeof json === 'object') {
                Object.assign(target, json);
            }
        }
        return json;
    } catch (error) {
        console.error(`Failed to load configuration: ${filename}`, error);
        return null;
    }
};

export const loadConfigurations = async () => {
    await Promise.all([
        topicService.loadTopics(),
        nameService.loadNames(),
        load('backgroundOptions.json', BACKGROUND_CATEGORIES),
        load('bodyShapeOptions.json', BODY_SHAPE_CATEGORIES),
        load('clothingOptions.json').then((json) => {
            if (!json) return;
            Object.assign(CLOTHING_BY_SETTING, json.CLOTHING_BY_SETTING);
            if (Array.isArray(json.BARE_COVERAGE_OPTIONS)) BARE_COVERAGE_OPTIONS.push(...json.BARE_COVERAGE_OPTIONS);
            Object.assign(GENDERED_CLOTHING_OPTIONS, json.GENDERED_CLOTHING_OPTIONS);
            if (Array.isArray(json.ARTISTIC_COVERAGE_LIST)) ARTISTIC_COVERAGE_LIST.push(...json.ARTISTIC_COVERAGE_LIST);
            updateClothingDerived();
        }),
        load('contrastOptions.json', CONTRAST_CATEGORIES),
        load('eyeOptions.json', EYE_OPTIONS).then(updateEyeDerived),
        load('generationPresets.json').then((json) => {
            if (!json) return;
            Object.assign(CLASS_HIERARCHY, json.CLASS_HIERARCHY);
            Object.assign(SPECIES_HIERARCHY, json.SPECIES_HIERARCHY);
            Object.assign(LOCATION_HIERARCHY, json.LOCATION_HIERARCHY);
            Object.assign(ATMOSPHERE_HIERARCHY, json.ATMOSPHERE_HIERARCHY);
            Object.assign(INTERACTION_HIERARCHY, json.INTERACTION_HIERARCHY);
        }),
        load('hairOptions.json', HAIR_CATEGORIES).then(updateHairDerived),
        load('lightingOptions.json', LIGHTING_CATEGORIES),
        load('partyPresets.json', PARTY_PRESETS),
        load('personThemes.json', PERSON_THEMES),
        load('portraitOptions.json').then((json) => {
            if (!json) return;
            if (Array.isArray(json.FRAMING_OPTIONS)) FRAMING_OPTIONS.push(...json.FRAMING_OPTIONS);
            Object.assign(PORTRAIT_EXPRESSIONS, json.PORTRAIT_EXPRESSIONS);
        }),
        load('poseOptions.json', POSE_CATEGORIES),
        load('skinOptions.json', SKIN_OPTIONS),
        load('smartClothesThemes.json', SMART_CLOTHES_THEMES),
        load('speciesOptions.json', SPECIES_CATEGORIES),
        load('transparencyOptions.json', TRANSPARENCY_METHODS),
        load('floodOptions.json', FLOOD_OPTIONS),
        load('clothingPileOptions.json', CLOTHING_PILE_OPTIONS),
        load('transformationOptions.json').then((json) => {
            if (!json) return;
            
            const pushArray = (target: any[], source: any[]) => {
                if (source && Array.isArray(source) && Array.isArray(target)) target.push(...source);
            };
            const assignObj = (target: any, source: any) => {
                if (source && typeof source === 'object') Object.assign(target, source);
            };

            pushArray(JEWELRY_STYLES, json.JEWELRY_STYLES);
            pushArray(PROP_STYLES, json.PROP_STYLES);
            pushArray(DIRT_TYPES, json.DIRT_TYPES);
            pushArray(SKIN_MARKING_STYLES, json.SKIN_MARKING_STYLES);
            assignObj(SETTINGS_CATEGORIES, json.SETTINGS_CATEGORIES);
            pushArray(CAMERA_POSITIONS, json.CAMERA_POSITIONS);
            pushArray(BODY_SURFACE_OPTIONS, json.BODY_SURFACE_OPTIONS);
            assignObj(BODY_PART_OPTIONS, json.BODY_PART_OPTIONS);
            pushArray(STYLE_OPTIONS, json.STYLE_OPTIONS);
            pushArray(ASPECT_RATIOS, json.ASPECT_RATIOS);
            pushArray(TIME_OPTIONS, json.TIME_OPTIONS);
            pushArray(WEATHER_OPTIONS, json.WEATHER_OPTIONS);
            pushArray(MOOD_OPTIONS, json.MOOD_OPTIONS);
            pushArray(GENDER_OPTIONS, json.GENDER_OPTIONS);
            assignObj(ANIMALS_CATEGORIES, json.ANIMALS_CATEGORIES);
            assignObj(OBJECTS_CATEGORIES, json.OBJECTS_CATEGORIES);
            assignObj(HAIR_STYLES_NESTED, json.HAIR_STYLES_NESTED);
            assignObj(HAIR_COLORS_NESTED, json.HAIR_COLORS_NESTED);
            pushArray(SKIN_COLORS, json.SKIN_COLORS);
            assignObj(EYE_COLORS_NESTED, json.EYE_COLORS_NESTED);
            pushArray(RESTRAINT_OPTIONS, json.RESTRAINT_OPTIONS);
            pushArray(EXTRA_EFFECT_OPTIONS, json.EXTRA_EFFECT_OPTIONS);
            pushArray(TRANSPARENCY_OPTIONS, json.TRANSPARENCY_OPTIONS);
            
            updateDerivedTransformationOptions();
        }),
    ]);
};
