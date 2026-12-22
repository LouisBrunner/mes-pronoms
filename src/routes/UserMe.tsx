import { LogOut, Save, Share2 } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { LoginModal } from "@/components/atproto/LoginModal.tsx";
import { Copiable } from "@/components/common/Copiable.tsx";
import { TooltipButton } from "@/components/common/TooltipButton.tsx";
import { PronounChooser } from "@/components/pronouns/form/PronounChooser.tsx";
import { PronounsLayout } from "@/components/pronouns/PronounsLayout.tsx";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { baseURL } from "@/config.ts";
import { useAllPronouns } from "@/hooks/useAllPronouns.ts";
import { useAllValid } from "@/hooks/useAllValid.ts";
import { useAtprotoSession } from "@/hooks/useAtprotoSession.ts";
import { useProfileRecord } from "@/hooks/useProfileRecord.ts";
import { PronounStore } from "@/logic/storage/store.ts";

export const UserMe = () => {
	const auth = useAtprotoSession();
	const store = useRef(new PronounStore()).current;
	const selections = useAllPronouns(store);
	const { isValid, setValidFor } = useAllValid();
	const { loading, loadFailed, saving, save } = useProfileRecord(
		auth.status === "signedIn" ? auth.session : undefined,
		store,
	);

	const onSignOut = async (): Promise<void> => {
		try {
			await auth.signOut();
		} catch (err) {
			toast.error("Erreur lors de la déconnexion", { description: `${err}` });
		}
	};

	if (auth.status === "loading" || (auth.status === "signedIn" && loading)) {
		return (
			<PronounsLayout menuItems={null} store={store}>
				{() => null}
			</PronounsLayout>
		);
	}

	if (auth.status === "signedOut") {
		return <LoginModal onSignIn={auth.signIn} />;
	}

	const profileURL = `${baseURL}/u/${auth.session.did}`;

	const menuItems = (
		<>
			<Popover>
				<PopoverTrigger asChild>
					<TooltipButton size="icon" tooltip="Partager" variant="ghost">
						<Share2 className="size-4" />
					</TooltipButton>
				</PopoverTrigger>
				<PopoverContent align="center" className="flex flex-col gap-3 me-2">
					<Copiable className="bg-primary/15 hover:bg-primary/25">
						{profileURL}
					</Copiable>
				</PopoverContent>
			</Popover>

			<TooltipButton
				disabled={!isValid || saving || loadFailed}
				onClick={save}
				size="icon"
				tooltip="Enregistrer"
				variant="ghost"
			>
				{saving ? <Spinner /> : <Save className="size-4" />}
			</TooltipButton>

			<TooltipButton
				onClick={onSignOut}
				size="icon"
				tooltip="Se déconnecter"
				variant="ghost"
			>
				<LogOut className="size-4" />
			</TooltipButton>
		</>
	);

	return (
		<PronounsLayout menuItems={menuItems} store={store}>
			{(pronoun) => (
				<PronounChooser
					key={pronoun}
					onValid={setValidFor}
					pronoun={pronoun}
					selections={selections}
					store={store}
				/>
			)}
		</PronounsLayout>
	);
};
