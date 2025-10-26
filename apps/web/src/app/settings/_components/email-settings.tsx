"use client";

import { authClient } from "@/lib/auth-client";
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

export function EmailSettings() {
	const { data, isPending } = authClient.useSession();
	const user = data?.user;

	if (isPending) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className="text-xl">Email Address</CardTitle>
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
					<CardTitle className="text-xl">Email Address</CardTitle>
					<CardDescription>Could not load user data</CardDescription>
				</CardHeader>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-xl">Email Address</CardTitle>
				<CardDescription>
					Your currently associated email address
				</CardDescription>
			</CardHeader>
			<CardContent>
				<FieldGroup>
					<Field>
						<Label htmlFor="current-email">Email</Label>
						<Input
							id="current-email"
							name="current-email"
							type="email"
							value={user.email}
							readOnly
							disabled
						/>
					</Field>
					<Field>
						<Button type="button" disabled>
							Update Email
						</Button>
						<p className="text-sm text-muted-foreground">
							Email changes are not supported at this time
						</p>
					</Field>
				</FieldGroup>
			</CardContent>
		</Card>
	);
}
