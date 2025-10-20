import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function sanitizeName(input: string): string {
	return input
		.replace(/[\u2018\u2019]/g, "'")
		.replace(/[\u2013\u2014]/g, "-")
		.replace(/\u00A0/g, " ")
		.replace(/[\u200B-\u200D\uFEFF]/g, "")
		.replace(/[ ]{2,}/g, " ")
		.trim();
}

export const nameRegex = /^\p{L}+(?:[ \-'](?:\p{L}+|\p{L}\.))*$/u;
