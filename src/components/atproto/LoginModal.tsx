import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog.tsx";
import { Field, FieldError, FieldLabel } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";

export type LoginModalProps = {
	onSignIn: (handle: string) => Promise<void>;
};

const HANDLE_OR_DID =
	/^(?:did:(?:plc|web):[A-Za-z0-9._:%-]+|(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)$/;

export const LoginModal = ({ onSignIn }: LoginModalProps) => {
	const [handle, setHandle] = useState("");
	const [pending, setPending] = useState(false);
	const [error, setError] = useState<string | undefined>();
	const id = useId();
	const trimmed = handle.trim();

	const onSubmit = (e: FormEvent<HTMLFormElement>): void => {
		e.preventDefault();
		if (!trimmed || pending) {
			return;
		}
		const identifier = trimmed.replace(/^@/, "");
		if (!HANDLE_OR_DID.test(identifier)) {
			setError("Identifiant invalide (ex. vous.bsky.social)");
			return;
		}
		setError(undefined);
		setPending(true);
		onSignIn(identifier).catch((err) => {
			setError(`Échec de la connexion : ${err}`);
			setPending(false);
		});
	};

	return (
		<Dialog open>
			<DialogContent showCloseButton={false}>
				<DialogHeader>
					<DialogTitle>Connexion avec atproto</DialogTitle>
					<DialogDescription>
						Entrez votre identifiant Bluesky (par exemple @vous.bsky.social)
						pour créer ou modifier votre profil.
					</DialogDescription>
				</DialogHeader>
				<form className="flex flex-col gap-4" onSubmit={onSubmit}>
					<Field>
						<FieldLabel htmlFor={id}>Identifiant</FieldLabel>
						<Input
							autoFocus
							disabled={pending}
							id={id}
							onChange={(e) => setHandle(e.target.value)}
							placeholder="@vous.bsky.social"
							value={handle}
						/>
						{error ? <FieldError>{error}</FieldError> : null}
					</Field>
					<Button disabled={!trimmed || pending} type="submit">
						{pending ? "Redirection..." : "Se connecter"}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
};
