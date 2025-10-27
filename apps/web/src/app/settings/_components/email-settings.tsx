"use client";

import { authClient } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Field, FieldGroup } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TriangleAlert } from "lucide-react";

export function EmailSettings() {
	const { data, isPending } = authClient.useSession();
	const user = data?.user;

	if (isPending) {
		return <Skeleton className="h-10 w-full max-w-md" />;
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
		<FieldGroup className="max-w-md">
			<Field>
				<Label htmlFor="current-email" className="sr-only">
					Email
				</Label>
				<Input
					id="current-email"
					name="current-email"
					type="email"
					value={user.email ?? "No email associated"}
					readOnly
					disabled
				/>
				<p className="text-xs text-muted-foreground">
					Email changes are not supported at this time
				</p>
			</Field>
		</FieldGroup>
	);
}
