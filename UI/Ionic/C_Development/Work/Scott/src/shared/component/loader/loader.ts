import { Component, ChangeDetectionStrategy, ElementRef, Input, HostBinding, OnInit} from '@angular/core';

@Component({
	selector: 'picis-spinner',
	templateUrl: '../../../assets/img/mask.svg',
	changeDetection: ChangeDetectionStrategy.OnPush
})

export class PicisSpinner implements OnInit {
	@HostBinding('class.play') isPlaying:boolean = false;
	@Input() set play(value: any) {
		this.isPlaying = value == 'loading';
	};

	rID: string;

	constructor(private el: ElementRef) {
	}

	ngOnInit() {
		this.rID = "" + Math.floor(Math.random() * 100);
		this.el.nativeElement.querySelector("#mask-target").setAttribute("id", "mask-target-"+this.rID);

		this.el.nativeElement.querySelector("#line-w").setAttribute("mask", "url(#mask-target-"+this.rID+")");
		// this.el.nativeElement.querySelector("#line").setAttribute("mask", "url(#mask-target-"+this.rID+")");
	}


}
