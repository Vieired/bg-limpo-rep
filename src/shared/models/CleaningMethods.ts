import type { CleaningMethodEnum } from "../enums/CleaningMethodEnum";

export interface ICleaningMethod {
    name: string;
    short_name?: string;
    enum: CleaningMethodEnum;
    photo?: string; // base64
    brand?: string;
    description?: string;
    isActive: boolean;
}