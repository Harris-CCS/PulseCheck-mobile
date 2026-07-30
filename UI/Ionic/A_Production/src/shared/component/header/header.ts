import { PulseHttpClientProvider } from '../../../shared/providers/pulse-http-client/pulse-http-client';
import { Component, Input, EventEmitter, Output, ChangeDetectionStrategy} from '@angular/core';
import { Subject } from 'rxjs/Rx';
import { PopoverController } from 'ionic-angular';
import { SettingsComponent } from '../settings/settings';

@Component({
	selector: 'header',
	templateUrl: 'header.html',
	changeDetection: ChangeDetectionStrategy.OnPush
})

export class HeaderComponent {
	@Input()  title: string ;
	
	loading: Subject<any> ;

	constructor(
		private client: PulseHttpClientProvider,
		public popoverCtrl: PopoverController
	) {
		this.loading = this.client.getLoading();
	}

	showPopup(event) {
		this.popoverCtrl.create(SettingsComponent, {}, {
			cssClass: 'settings'
		}).present({
			ev: event
		});
	}
}
