import { Directive, ElementRef, Input, HostBinding } from '@angular/core';

@Directive({
	selector: '[pulse-collapsible]'
})

export class CollapsibleDirective {
	private expanded;

	constructor(
		private el: ElementRef
	) {
		this.el.nativeElement.className += " collapsible";
	}
 
	@Input('pulse-collapsible') private set collapse(value: boolean) {
		if (value !== undefined) {
			this.expanded = value;
			value ? this.hide() : this.show();
		}
	}

	@Input() set refresh(value: boolean) {
		if (!this.expanded) {
			setTimeout(() => {
				let elem = this.el.nativeElement;
				let x = elem.children.length == 1 && elem.firstElementChild;
				let height = Math.round(x.getBoundingClientRect().height);

				this.el.nativeElement.style.height = (Math.min(height, this.el.nativeElement.scrollHeight + 1)) + 'px';
			}, 0);
		}
	}

	hide() {
		setTimeout(() => {
			this.el.nativeElement.style.height = '0px';
		}, 0);
	}

	show() {
		setTimeout(() => {
			this.el.nativeElement.style.height = (this.el.nativeElement.scrollHeight + 1) + 'px';
		}, 0);
	}
}