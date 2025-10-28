"use client";

import { useState, useRef, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import imageCompression from "browser-image-compression";
import ReactCrop, { type Crop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import {
	ALLOWED_MIME_TYPES,
	AVATAR_COMPRESSION_OPTIONS,
	MAX_AVATAR_SIZE_BYTES,
	MAX_AVATAR_SIZE_MB,
	blobToBase64,
	centerAspectCrop,
	getCroppedImgBlob,
	getInitials,
} from "@/lib/utils";
import { TriangleAlert, Upload } from "lucide-react";

export function AvatarSettings() {
	const queryClient = useQueryClient();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const imgRef = useRef<HTMLImageElement>(null);
	const router = useRouter();

	const [isCroppingDialogOpen, setIsCroppingDialogOpen] = useState(false);
	const [isProcessing, setIsProcessing] = useState(false);
	const [imgSrc, setImgSrc] = useState("");
	const [crop, setCrop] = useState<Crop>();
	const [aspect] = useState(1 / 1);
	const [completedCrop, setCompletedCrop] = useState<Crop>();
	const [displayUrl, setDisplayUrl] = useState("");

	const { data, isPending } = authClient.useSession();
	const user = data?.user;

	useEffect(() => {
		setDisplayUrl(user?.image ?? "/avatars/default-avatar.svg");
	}, [user?.image]);

	const uploadAvatarMutation = useMutation(
		trpc.user.uploadAvatar.mutationOptions({
			onSuccess: (data) => {
				toast.success(data.message);
				resetUploadState();

				queryClient.invalidateQueries({
					queryKey: trpc.privateData.queryKey(),
				});

				authClient.updateUser(
					{ name: user?.name },
					{
						onSuccess: () => {
							console.log("Avatar session re-fetch successful");
							router.refresh();
						},
						onError: (err) => {
							console.error("Avatar session re-fetch failed, reloading:", err);
							window.location.reload();
						},
					},
				);
			},
			onError: (error) => {
				toast.error(error.message || "Failed to upload avatar");
			},
			onSettled: () => {
				setIsProcessing(false);
			},
		}),
	);

	function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
		const { width, height } = e.currentTarget;
		setCrop(centerAspectCrop(width, height, aspect));
	}

	const triggerFileInput = () => {
		fileInputRef.current?.click();
	};

	const resetUploadState = () => {
		if (fileInputRef.current) fileInputRef.current.value = "";
		setImgSrc("");
		setCrop(undefined);
		setCompletedCrop(undefined);
		setIsCroppingDialogOpen(false);
		setIsProcessing(false);
	};

	const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		setCrop(undefined);
		setCompletedCrop(undefined);
		setIsProcessing(false);
		const file = event.target.files?.[0];
		if (!file) return;
		if (!ALLOWED_MIME_TYPES.includes(file.type)) {
			toast.error("Invalid file type. Only JPG, PNG, and WEBP are allowed");
			if (fileInputRef.current) fileInputRef.current.value = "";
			return;
		}
		if (file.size > MAX_AVATAR_SIZE_BYTES) {
			toast.error(`File is too large. Max size is ${MAX_AVATAR_SIZE_MB}MB`);
			if (fileInputRef.current) fileInputRef.current.value = "";
			return;
		}

		const reader = new FileReader();
		reader.addEventListener("load", () =>
			setImgSrc(reader.result?.toString() || ""),
		);
		reader.readAsDataURL(file);
		setIsCroppingDialogOpen(true);
	};

	const handleConfirmAndUpload = async () => {
		if (completedCrop?.width && completedCrop?.height && imgRef.current) {
			setIsProcessing(true);
			const originalType = imgSrc.substring(
				"data:".length,
				imgSrc.indexOf(";base64"),
			);
			const croppedBlob = await getCroppedImgBlob(
				imgRef.current,
				completedCrop,
				originalType,
			);

			if (croppedBlob) {
				try {
					const compressedBlob = await imageCompression(
						new File([croppedBlob], `temp.${originalType.split("/")[1]}`, {
							type: originalType,
						}),
						AVATAR_COMPRESSION_OPTIONS,
					);
					const fileBase64 = await blobToBase64(compressedBlob);
					if (typeof fileBase64 !== "string") {
						throw new Error("Could not convert image to base64");
					}

					await uploadAvatarMutation.mutateAsync({
						fileBase64: fileBase64,
						contentType: compressedBlob.type,
					});
				} catch (error: any) {
					console.error("Crop/Compress/Upload failed:", error);
					toast.error(error.message || "An error occurred");
					setIsProcessing(false);
				}
			} else {
				toast.error("Could not crop the image");
				setIsProcessing(false);
			}
		} else {
			toast.error("Please select a crop area");
		}
	};

	if (isPending) {
		return (
			<div className="flex items-center gap-4">
				<Skeleton className="h-24 w-24 rounded-lg" />
				<Skeleton className="h-10 w-48" />
			</div>
		);
	}

	if (!user) {
		return (
			<Alert variant="destructive" className="max-w-md">
				<TriangleAlert />
				<AlertTitle>Error Loading Account</AlertTitle>
				<AlertDescription>
					Could not load user data. Please try refreshing the page.
				</AlertDescription>
			</Alert>
		);
	}

	return (
		<>
			<div className="flex flex-row items-center gap-4">
				<Avatar className="h-24 w-24 rounded-lg shrink-0">
					<AvatarImage
						src={displayUrl}
						alt={user.name ?? "User Avatar"}
						key={displayUrl}
					/>
					<AvatarFallback className="rounded-lg text-xl">
						{getInitials(user.name)}
					</AvatarFallback>
				</Avatar>
				<input
					type="file"
					ref={fileInputRef}
					id="avatar-upload-input"
					className="hidden"
					accept={ALLOWED_MIME_TYPES.join(",")}
					onChange={handleFileSelect}
					disabled={isProcessing}
				/>
				<div className="flex flex-col gap-2">
					<Button
						variant="outline"
						onClick={triggerFileInput}
						disabled={isProcessing}
					>
						<Upload className="mr-2 h-4 w-4" />
						Upload Image
					</Button>
					<p className="text-sm text-muted-foreground">
						JPEG, PNG, or WEBP (Max 2MB)
					</p>
				</div>
			</div>

			<Dialog
				open={isCroppingDialogOpen}
				onOpenChange={(open) => {
					if (!isProcessing) setIsCroppingDialogOpen(open);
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
								onChange={(_, percentCrop) => setCrop(percentCrop)}
								onComplete={(c) => setCompletedCrop(c)}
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
							onClick={() => {
								setIsCroppingDialogOpen(false);
								resetUploadState();
							}}
							disabled={isProcessing}
						>
							Cancel
						</Button>
						<Button
							type="button"
							onClick={handleConfirmAndUpload}
							disabled={
								isProcessing || !completedCrop?.width || !completedCrop?.height
							}
							className="min-w-[10ch]"
						>
							{isProcessing ? "Saving..." : "Save"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
}
