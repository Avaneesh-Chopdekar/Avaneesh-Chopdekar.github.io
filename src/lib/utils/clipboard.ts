/** Copy text with a legacy fallback for non-secure contexts. */
export async function copyText(text: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		const textarea = document.createElement('textarea');
		textarea.value = text;
		textarea.setAttribute('readonly', '');
		textarea.style.position = 'fixed';
		textarea.style.opacity = '0';
		document.body.appendChild(textarea);
		textarea.select();

		let succeeded: boolean;
		try {
			succeeded = document.execCommand('copy');
		} catch {
			succeeded = false;
		} finally {
			document.body.removeChild(textarea);
		}
		return succeeded;
	}
}
