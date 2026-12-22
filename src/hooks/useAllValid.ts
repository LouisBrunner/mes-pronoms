import { useCallback, useRef, useState } from "react";
import { type PronounKind, PronounList } from "@/logic/pronouns/index.ts";

export type UseAllValid = {
	isValid: boolean;
	setValidFor: (pronoun: PronounKind, valid: boolean) => void;
};

export const useAllValid = (): UseAllValid => {
	const [isValid, setValid] = useState(true);
	const validPronouns = useRef<Partial<Record<PronounKind, boolean>>>({});

	const setValidFor = useCallback(
		(pronoun: PronounKind, valid: boolean): void => {
			validPronouns.current[pronoun] = valid;
			const reduced = PronounList.reduce<boolean>(
				(allValid: boolean, kind: PronounKind): boolean =>
					(validPronouns.current[kind] ?? false) && allValid,
				true,
			);
			setValid(reduced);
		},
		[],
	);

	return { isValid, setValidFor };
};
