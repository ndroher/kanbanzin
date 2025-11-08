import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authClient } from "@/lib/auth-client";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, UserRoundCog, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/utils";

export default function UserMenu() {
	const router = useRouter();
	const { data: session, isPending } = authClient.useSession();
	const user = session?.user;

	if (isPending) {
		return <Skeleton className="h-9 w-9" />;
	}

	if (!session) {
		return (
			<div className="flex items-center gap-2">
				<Button variant="outline" asChild>
					<Link href="/auth?view=signin">Sign In</Link>
				</Button>
				<Button asChild>
					<Link href="/auth?view=signup">Sign up</Link>
				</Button>
			</div>
		);
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Avatar
					className={cn(
						"h-9 w-9 rounded-lg cursor-pointer",
						"transition-opacity hover:opacity-80",
						"focus-visible:outline-none focus-visible:ring-2",
						"focus-visible:ring-ring focus-visible:ring-offset-2",
					)}
				>
					<AvatarImage
						src={user?.image ?? "/avatars/default-avatar.jpg"}
						alt={user?.name ?? "User Avatar"}
						key={user?.image}
					/>
					<AvatarFallback className="rounded-lg">
						{getInitials(user?.name)}
					</AvatarFallback>
				</Avatar>
			</DropdownMenuTrigger>
			<DropdownMenuContent
				className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg bg-background"
				align="end"
			>
				{session.user.isAnonymous ? (
					<>
						<DropdownMenuLabel className="p-0 font-normal">
							<div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
								<Avatar className="h-11 w-11 rounded-lg">
									<AvatarImage
										src="/avatars/default-avatar.jpg"
										alt={session.user.name}
									/>
									<AvatarFallback className="rounded-lg">G</AvatarFallback>
								</Avatar>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">Guest Session</span>
								</div>
							</div>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />

						<DropdownMenuItem asChild className="cursor-pointer">
							<Link href="/auth?view=signup">
								<UserPlus />
								Create Account & Save
							</Link>
						</DropdownMenuItem>
					</>
				) : (
					<>
						<DropdownMenuLabel className="p-0 font-normal">
							<div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
								<Avatar className="h-11 w-11 rounded-lg">
									<AvatarImage
										src={session.user.image ?? "/avatars/default-avatar.jpg"}
										alt={session.user.name}
										key={session.user.image}
									/>
									<AvatarFallback className="rounded-lg">
										{getInitials(user?.name)}
									</AvatarFallback>
								</Avatar>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">
										{session.user.name}
									</span>
									<span className="truncate text-xs text-muted-foreground">
										{session.user.email}
									</span>
								</div>
							</div>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />
						<DropdownMenuItem asChild className="cursor-pointer">
							<Link href="/settings">
								<UserRoundCog />
								Account Settings
							</Link>
						</DropdownMenuItem>
					</>
				)}

				<DropdownMenuSeparator />
				<DropdownMenuItem
					className="cursor-pointer"
					onClick={() => {
						authClient.signOut({
							fetchOptions: {
								onSuccess: () => {
									router.push("/");
								},
							},
						});
					}}
				>
					<LogOut />
					Sign Out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
