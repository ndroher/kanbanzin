"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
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
			<Card>
				<CardHeader>
					<CardTitle className="text-xl">Display Name</CardTitle>
					<CardDescription>Loading...</CardDescription>
				</CardHeader>
				<CardContent>
					<Skeleton className="h-10 w-full" />
				</CardContent>
			</Card>
		);
	}

	if (!user) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className="text-xl">Display Name</CardTitle>
					<CardDescription>Could not load user data</CardDescription>
				</CardHeader>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-xl">Display Name</CardTitle>
				<CardDescription>
					Update your display name as it appears on Kanbanzin
				</CardDescription>
			</CardHeader>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<CardContent>
					<FieldGroup>
						<form.Field name="name">
							{(field) => (
								<Field>
									<Label htmlFor={field.name}>Name</Label>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
									/>
									{field.state.meta.errors.map((error) => (
										<p key={error?.message} className="text-sm text-red-500">
											{error?.message}
										</p>
									))}
								</Field>
							)}
						</form.Field>

						<Field>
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
										disabled={!canSubmit || !isDirty || isAwaitingSessionUpdate}
									>
										{isSubmitting || isAwaitingSessionUpdate
											? "Saving..."
											: "Update Name"}
									</Button>
								)}
							</form.Subscribe>
						</Field>
					</FieldGroup>
				</CardContent>
			</form>
		</Card>
	);
}
