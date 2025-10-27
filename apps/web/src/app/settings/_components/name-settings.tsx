"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Field, FieldGroup } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TriangleAlert } from "lucide-react";
import { sanitizeName, nameRegex } from "@/lib/utils";

export function NameSettings() {
	const { data, isPending } = authClient.useSession();
	const user = data?.user;

	const [isAwaitingSessionUpdate, setIsAwaitingSessionUpdate] = useState(false);

	const form = useForm({
		defaultValues: {
			name: user?.name ?? "",
		},
		onSubmit: async ({ value }) => {
			if (value.name === (user?.name ?? "")) {
				toast.info("Name has not changed");
				return;
			}

			await authClient.updateUser(
				{
					name: value.name,
				},
				{
					onSuccess: () => {
						toast.success("Name updated successfully");
						setIsAwaitingSessionUpdate(true);
					},
					onError: (error) => {
						toast.error(error.error.message || "Failed to update name");
						setIsAwaitingSessionUpdate(false);
					},
				},
			);
		},
		validators: {
			onSubmit: z.object({
				name: z
					.string()
					.transform(sanitizeName)
					.pipe(
						z
							.string()
							.min(2, "Name must be at least 2 characters")
							.max(50, "Name cannot exceed 50 characters")
							.refine((val) => val.length < 2 || nameRegex.test(val), {
								message: "Name contains invalid characters or format",
							}),
					),
			}),
		},
	});

	useEffect(() => {
		if (user?.name !== undefined) {
			form.reset({ name: user.name ?? "" });
			setIsAwaitingSessionUpdate(false);
		}
	}, [user?.name]);

	if (isPending) {
		return (
			<div className="flex gap-2 max-w-md">
				<Skeleton className="h-10 flex-1" />
				<Skeleton className="h-10 w-24" />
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
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
		>
			<FieldGroup className="max-w-md">
				<form.Field name="name">
					{(field) => (
						<Field>
							<Label htmlFor={field.name} className="sr-only">
								Name
							</Label>
							<div className="flex w-full items-start gap-2">
								<Input
									id={field.name}
									name={field.name}
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
									className="flex-1"
									autoComplete="true"
								/>
								<form.Subscribe
									selector={(state) => [
										state.canSubmit,
										state.isSubmitting,
										state.isDirty,
									]}
								>
									{([canSubmit, isSubmitting, isDirty]) => (
										<Button
											type="submit"
											disabled={
												!canSubmit || !isDirty || isAwaitingSessionUpdate
											}
											className="min-w-[10ch]"
										>
											{isSubmitting || isAwaitingSessionUpdate
												? "Saving..."
												: "Save"}
										</Button>
									)}
								</form.Subscribe>
							</div>
							{field.state.meta.errors.map((error) => (
								<p key={error?.message} className="text-sm text-red-500 mt-1">
									{error?.message}
								</p>
							))}
						</Field>
					)}
				</form.Field>
			</FieldGroup>
		</form>
	);
}
