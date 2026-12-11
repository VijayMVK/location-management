import { AfterViewInit, Directive, ElementRef, OnDestroy, inject } from '@angular/core';

/** Synchronizes vertical scroll positions across frozen and unfrozen PrimeNG tree table bodies. */
@Directive({
	selector: 'p-treeTable[treeTableScrollSync]',
	standalone: true,
})
export class TreeTableScrollSyncDirective implements AfterViewInit, OnDestroy {
	private readonly host = inject(ElementRef<HTMLElement>);
	private readonly scrollableBodySelector = '.p-treetable-scrollable-body';
	private readonly mutationObserver = new MutationObserver((mutations) => this.handleMutations(mutations));
	private scrollBodies: HTMLElement[] = [];

	ngAfterViewInit(): void {
		this.registerScrollBodies();
		this.mutationObserver.observe(this.host.nativeElement, { childList: true, subtree: true });
	}

	ngOnDestroy(): void {
		this.mutationObserver.disconnect();
		this.removeScrollListeners();
	}

	private registerScrollBodies(): void {
		const scrollBodies = Array.from(
			(this.host.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(this.scrollableBodySelector),
		);

		if (scrollBodies.length === this.scrollBodies.length && scrollBodies.every((body, index) => body === this.scrollBodies[index])) {
			return;
		}

		this.removeScrollListeners();
		this.scrollBodies = scrollBodies;
		this.host.nativeElement.addEventListener('scroll', this.syncScrollPositions, true);
	}

	private readonly syncScrollPositions = (event: Event): void => {
		const sourceBody = (event.target as HTMLElement | null)?.closest<HTMLElement>(this.scrollableBodySelector);
		if (!sourceBody || !this.scrollBodies.includes(sourceBody)) {
			return;
		}

		for (const body of this.scrollBodies) {
			if (body !== sourceBody && body.scrollTop !== sourceBody.scrollTop) {
				body.scrollTop = sourceBody.scrollTop;
			}
		}
	};

	private handleMutations(mutations: MutationRecord[]): void {
		if (mutations.some((mutation) => this.hasScrollBodyChanges(mutation))) {
			this.registerScrollBodies();
		}
	}

	private hasScrollBodyChanges(mutation: MutationRecord): boolean {
		return Array.from(mutation.addedNodes)
			.concat(Array.from(mutation.removedNodes))
			.some((node) => this.containsScrollBody(node));
	}

	private containsScrollBody(node: Node): boolean {
		return (
			node instanceof HTMLElement &&
			(node.matches(this.scrollableBodySelector) || !!node.querySelector(this.scrollableBodySelector))
		);
	}

	private removeScrollListeners(): void {
		this.host.nativeElement.removeEventListener('scroll', this.syncScrollPositions, true);
	}
}