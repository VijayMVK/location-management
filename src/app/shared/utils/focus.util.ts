/**
 * Blurs the currently focused element so CDK overlays (e.g. MatDialog) can safely
 * apply aria-hidden to the app root without leaving focus inside a hidden subtree.
 */
export function blurActiveElement(): void {
    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement) {
        activeElement.blur();
    }
}

export function blurActiveElementDeferred(callback: () => void): void {
    setTimeout(() => {
        blurActiveElement();
        callback();
    });
}
