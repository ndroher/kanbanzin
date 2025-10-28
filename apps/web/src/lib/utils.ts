import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { type Crop, centerCrop, makeAspectCrop } from "react-image-crop";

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

export const MAX_AVATAR_SIZE_MB = 2;
export const MAX_AVATAR_SIZE_BYTES = MAX_AVATAR_SIZE_MB * 1024 * 1024;
export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const AVATAR_COMPRESSION_OPTIONS = {
	maxSizeMB: 0.1,
	maxWidthOrHeight: 96,
	useWebWorker: true,
};

export const getInitials = (name: string | null | undefined): string => {
	if (!name) return "??";
	return name
		.split(" ")
		.map((n) => n[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();
};

export function getCroppedImgBlob(
	image: HTMLImageElement,
	crop: Crop,
	fileType: string = "image/png",
): Promise<Blob | null> {
	const canvas = document.createElement("canvas");
	const scaleX = image.naturalWidth / image.width;
	const scaleY = image.naturalHeight / image.height;
	const pixelRatio = window.devicePixelRatio || 1;
	const canvasWidth = Math.max(1, Math.floor(crop.width * scaleX * pixelRatio));
	const canvasHeight = Math.max(
		1,
		Math.floor(crop.height * scaleY * pixelRatio),
	);
	canvas.width = canvasWidth;
	canvas.height = canvasHeight;
	const ctx = canvas.getContext("2d");

	if (!ctx) return Promise.resolve(null);

	const cropX = crop.x * scaleX;
	const cropY = crop.y * scaleY;
	const cropWidth = crop.width * scaleX;
	const cropHeight = crop.height * scaleY;

	if (cropWidth <= 0 || cropHeight <= 0) return Promise.resolve(null);

	ctx.scale(pixelRatio, pixelRatio);
	ctx.imageSmoothingQuality = "high";

	ctx.drawImage(
		image,
		cropX,
		cropY,
		cropWidth,
		cropHeight,
		0,
		0,
		cropWidth,
		cropHeight,
	);

	return new Promise((resolve) => {
		canvas.toBlob(
			(blob) => {
				resolve(blob);
			},
			fileType,
			0.9,
		);
	});
}

export function blobToBase64(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => resolve(reader.result as string);
		reader.onerror = (error) => reject(error);
		reader.readAsDataURL(blob);
	});
}

export function centerAspectCrop(
	mediaWidth: number,
	mediaHeight: number,
	aspect: number,
): Crop {
	return centerCrop(
		makeAspectCrop({ unit: "%", width: 100 }, aspect, mediaWidth, mediaHeight),
		mediaWidth,
		mediaHeight,
	);
}
