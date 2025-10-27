"use client";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import ReactCrop, { type Crop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

interface AvatarCropDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	isProcessing: boolean;
	imgSrc: string;
	crop: Crop | undefined;
	onCropChange: (c: Crop, pc: Crop) => void;
	onCropComplete: (c: Crop) => void;
	aspect: number;
	imgRef: React.RefObject<HTMLImageElement | null>;
	onImageLoad: (e: React.SyntheticEvent<HTMLImageElement>) => void;
	onCancel: () => void;
	onConfirm: () => void;
	isConfirmDisabled: boolean;
}

export function AvatarCropDialog({
	isOpen,
	onOpenChange,
	isProcessing,
	imgSrc,
	crop,
	onCropChange,
	onCropComplete,
	aspect,
	imgRef,
	onImageLoad,
	onCancel,
	onConfirm,
	isConfirmDisabled,
}: AvatarCropDialogProps) {
	return (
		<Dialog
			open={isOpen}
			onOpenChange={(open) => {
				if (!isProcessing) onOpenChange(open);
			}}
		>
			<DialogContent className="sm:max-w-[625px]">
				<DialogHeader>
					<DialogTitle>Adjust your profile picture</DialogTitle>
					<DialogDescription>
						Move and scale the selection to frame your new avatar
					</DialogDescription>
				</DialogHeader>
				{imgSrc && (
					<div className="flex justify-center items-center my-4">
						<ReactCrop
							crop={crop}
							onChange={onCropChange}
							onComplete={onCropComplete}
							aspect={aspect}
							minWidth={64}
							minHeight={64}
							ruleOfThirds
						>
							<img
								ref={imgRef}
								alt="Crop preview"
								src={imgSrc}
								style={{ maxHeight: "60vh", objectFit: "contain" }}
								onLoad={onImageLoad}
							/>
						</ReactCrop>
					</div>
				)}
				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						onClick={onCancel}
						disabled={isProcessing}
					>
						Cancel
					</Button>
					<Button
						type="button"
						onClick={onConfirm}
						disabled={isProcessing || isConfirmDisabled}
					>
						{isProcessing ? "Saving..." : "Update Avatar"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
