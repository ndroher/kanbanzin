import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, UserRoundCog, LogOut } from "lucide-react";

export default function UserMenu() {
	const router = useRouter();
	const { data: session, isPending } = authClient.useSession();

	if (isPending) {
		return <Skeleton className="h-9 w-24" />;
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
				{/* //TODO: add Avatar
				<SidebarMenuButton className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
					<Avatar className="h-8 w-8 rounded-lg">
						<AvatarImage src={session.user.avatar} alt={session.user.name} />
						<AvatarFallback className="rounded-lg">KB</AvatarFallback>
					</Avatar>
				</SidebarMenuButton> */}
				<Button variant="outline">
					{session.user.isAnonymous ? "Guest" : session.user.name}
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent
				className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
				align="end"
			>
				{session.user.isAnonymous ? (
					<>
						<DropdownMenuLabel className="p-0 font-normal">
							<div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
								{/* //TODO add Avatar
								<Avatar className="h-8 w-8 rounded-lg">
									<AvatarImage
										src={session.user.avatar}
										alt={session.user.name}
									/>
									<AvatarFallback className="rounded-lg">KB</AvatarFallback>
								</Avatar> */}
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
								{/* //TODO add Avatar
								<Avatar className="h-8 w-8 rounded-lg">
									<AvatarImage
										src={session.user.avatar}
										alt={session.user.name}
									/>
									<AvatarFallback className="rounded-lg">KB</AvatarFallback>
								</Avatar> */}
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">
										{session.user.name}
									</span>
									<span className="truncate text-xs">{session.user.email}</span>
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
