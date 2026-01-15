
import { SPECIES_CATEGORIES } from './speciesOptions';
export { SPECIES_CATEGORIES };

import { CLOTHING_BY_SETTING as CLOTHING_DATA, BARE_COVERAGE_OPTIONS as BARE_DATA, FULL_BODY_STYLES as FULL_BODY_DATA } from './clothingOptions';

export const CLOTHING_BY_SETTING = CLOTHING_DATA;
export const FULL_BODY_STYLES = FULL_BODY_DATA;
export const BARE_COVERAGE_OPTIONS = BARE_DATA;

// Arrays
export const JEWELRY_STYLES: string[] = [];
export const PROP_STYLES: string[] = [];
export const DIRT_TYPES: string[] = [];
export const SKIN_MARKING_STYLES: string[] = [];
export const SETTINGS_CATEGORIES: any = {};
export const SETTINGS: string[] = []; // Derived

export const CAMERA_POSITIONS: string[] = [];
export const BODY_SURFACE_OPTIONS: string[] = [];

// BODY_PART_OPTIONS depends on BODY_SURFACE_OPTIONS loaded first?
// It's a structure. We can init it empty.
export const BODY_PART_OPTIONS: any = {
    head: [],
    torso: [],
    left_arm: [],
    right_arm: [],
    left_leg: [],
    right_leg: [],
    feet: [],
    full_body: []
};

export const STYLE_OPTIONS: string[] = [];
export const ASPECT_RATIOS: string[] = [];
export const TIME_OPTIONS: string[] = [];
export const WEATHER_OPTIONS: string[] = [];
export const MOOD_OPTIONS: string[] = [];
export const GENDER_OPTIONS: string[] = [];
export const ANIMALS_CATEGORIES: any = {};
export const OBJECTS_CATEGORIES: any = {};

export const SPECIES_OPTIONS: string[] = []; // Derived
export const ANIMALS_OPTIONS: string[] = []; // Derived
export const OBJECTS_OPTIONS: string[] = []; // Derived

export const HAIR_STYLES_NESTED: any = {};
export const HAIR_STYLES: string[] = []; // Derived

export const HAIR_COLORS_NESTED: any = {};
export const HAIR_COLORS: string[] = []; // Derived

export const SKIN_COLORS: string[] = [];

export const EYE_COLORS_NESTED: any = {};
export const EYE_COLORS: string[] = []; // Derived

export const RESTRAINT_OPTIONS: string[] = [];
export const EXTRA_EFFECT_OPTIONS: string[] = [];
export const TRANSPARENCY_OPTIONS: string[] = [];

const flattenDeep = (obj: any): string[] => {
    if (Array.isArray(obj)) return obj;
    return Object.values(obj).flatMap(v => flattenDeep(v));
};

export const updateDerivedTransformationOptions = () => {
    // Populate SETTINGS from SETTINGS_CATEGORIES
    if(Object.keys(SETTINGS_CATEGORIES).length > 0) {
        SETTINGS.length = 0;
        SETTINGS.push(...Object.values(SETTINGS_CATEGORIES).flatMap((cat: any) => Object.values(cat).flat()).sort() as string[]);
    }

    // Populate derived arrays
    SPECIES_OPTIONS.length = 0;
    if(Object.keys(SPECIES_CATEGORIES).length > 0) {
        SPECIES_OPTIONS.push(...flattenDeep(SPECIES_CATEGORIES).sort());
    }

    ANIMALS_OPTIONS.length = 0;
    if(Object.keys(ANIMALS_CATEGORIES).length > 0) {
        ANIMALS_OPTIONS.push(...flattenDeep(ANIMALS_CATEGORIES).sort());
    }

    OBJECTS_OPTIONS.length = 0;
    if(Object.keys(OBJECTS_CATEGORIES).length > 0) {
        OBJECTS_OPTIONS.push(...flattenDeep(OBJECTS_CATEGORIES).sort());
    }

    HAIR_STYLES.length = 0;
    if(Object.keys(HAIR_STYLES_NESTED).length > 0) {
        HAIR_STYLES.push(...Object.values(HAIR_STYLES_NESTED).flat().sort() as string[]);
    }

    HAIR_COLORS.length = 0;
    if(Object.keys(HAIR_COLORS_NESTED).length > 0) {
        HAIR_COLORS.push(...Object.values(HAIR_COLORS_NESTED).flat().sort() as string[]);
    }

    EYE_COLORS.length = 0;
    if(Object.keys(EYE_COLORS_NESTED).length > 0) {
        EYE_COLORS.push(...Object.values(EYE_COLORS_NESTED).flat().sort() as string[]);
    }
    
    // Update BODY_PART_OPTIONS logic manually if needed or load from JSON directly
    // The previous code constructed it from BODY_SURFACE_OPTIONS + data.feet
    // We assume BODY_PART_OPTIONS will be populated directly from JSON or we need to fix it in configLoader
    // Let's assume the JSON contains the full structure for BODY_PART_OPTIONS
}
