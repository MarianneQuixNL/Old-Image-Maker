
import { CLOTHING_BY_SETTING as CLOTHING_DATA, BARE_COVERAGE_OPTIONS as BARE_DATA, FULL_BODY_STYLES as FULL_BODY_DATA } from './clothingOptions';

export const CLOTHING_BY_SETTING: any = {};
export const FULL_BODY_STYLES: string[] = [];
export const BARE_COVERAGE_OPTIONS: string[] = [];
export const GENDERED_CLOTHING_OPTIONS: any = {};
export const CLOTHING_CATEGORIES: string[] = [];
export const ARTISTIC_COVERAGE_LIST: string[] = [];

// Helper to deeply flatten nested objects into a single array of strings
const flattenValues = (obj: any): string[] => {
    if (Array.isArray(obj)) return obj;
    if (obj && typeof obj === 'object') {
        return Object.values(obj).flatMap(v => flattenValues(v));
    }
    return [];
};

export const updateClothingDerived = () => {
    if(CLOTHING_BY_SETTING["Casual"]) {
        FULL_BODY_STYLES.length = 0;
        if (Array.isArray(CLOTHING_BY_SETTING["Casual"])) {
            FULL_BODY_STYLES.push(...CLOTHING_BY_SETTING["Casual"]);
        }
    }
    if(GENDERED_CLOTHING_OPTIONS["Androgynous"]) {
        CLOTHING_CATEGORIES.length = 0;
        // Flatten the nested object structure before spreading
        const items = flattenValues(GENDERED_CLOTHING_OPTIONS["Androgynous"]);
        CLOTHING_CATEGORIES.push(...items);
    }
}
