/**
 * Copy text to the clipboard.
 *
 * `navigator.clipboard.writeText` needs a secure context and a real user
 * gesture, and quietly rejects when it doesn't have one. The hidden-textarea
 * fallback is deprecated but still works everywhere, which is what matters
 * inside a webview.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fall through to the old method.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}
