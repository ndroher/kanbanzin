import { protectedProcedure, router } from "../index";
import { z } from "zod";
import prisma from "@kanbanzin/db";
import { TRPCError } from "@trpc/server";
import { auth } from "@kanbanzin/auth";
import { put, del } from "@vercel/blob";

const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const BLOB_URL_HOST = process.env.BLOB_URL_HOST || "vercel-storage.com";

export const userRouter = router({
	uploadAvatar: protectedProcedure
		.input(
			z.object({
				fileBase64: z.string().startsWith("data:image/"),
				contentType: z
					.string()
					.refine((type) => ALLOWED_AVATAR_TYPES.includes(type)),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const userId = ctx.session.user.id;

			try {
				const base64Data = input.fileBase64.split(",")[1];
				if (!base64Data) {
					throw new TRPCError({
						code: "BAD_REQUEST",
						message: "Invalid base64 data",
					});
				}
				const fileBuffer = Buffer.from(base64Data, "base64");

				if (fileBuffer.byteLength > MAX_AVATAR_SIZE_BYTES) {
					throw new TRPCError({
						code: "PAYLOAD_TOO_LARGE",
						message: `File exceeds max size (${MAX_AVATAR_SIZE_BYTES}MB)`,
					});
				}

				const fileExtension = input.contentType.split("/")[1] ?? "png";
				const blobPathname = `kanbanzin/avatars/${userId}/avatar.${fileExtension}`;

				try {
					const user = await prisma.user.findUnique({
						where: { id: userId },
						select: { image: true },
					});
					const currentImageUrl = user?.image;
					if (
						currentImageUrl &&
						currentImageUrl.includes(BLOB_URL_HOST) &&
						!currentImageUrl.endsWith("/default-avatar.svg")
					) {
						await del(currentImageUrl);
					}
				} catch (delError) {
					console.error(
						"Non-critical: Failed to delete previous avatar:",
						delError,
					);
				}

				const blobResult = await put(blobPathname, fileBuffer, {
					access: "public",
					contentType: input.contentType,
					addRandomSuffix: true,
					cacheControlMaxAge: 60 * 60 * 24 * 30,
				});

				await auth.api.updateUser({
					body: { image: blobResult.url },
					headers: ctx.req.headers,
				});

				return {
					success: true,
					url: blobResult.url,
					message: "Avatar updated successfully",
				};
			} catch (error: any) {
				console.error("Error uploading avatar:", error);
				if (error instanceof TRPCError) throw error;
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: error.message || "Could not upload avatar",
				});
			}
		}),
});
