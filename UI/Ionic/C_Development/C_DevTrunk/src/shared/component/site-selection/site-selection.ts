import { Component, EventEmitter, Output, Input} from '@angular/core';
import { SiteSelectionService } from '../../../shared/services/site-selection-service';
import { AlertController } from 'ionic-angular';
import { GlobalVars } from '../../utils/globals';

@Component({
	selector: 'site-selection',
	templateUrl: 'site-selection.html'
})

export class SiteSelectionComponent {
	private _sites;
	private alertInputs:any[] = [];
	@Output() selectedSiteChange = new EventEmitter<any>();
	@Input() selectedSite;
	@Input() autoShow;
	@Input() set sites(data:any[]) {
		this._sites = data;
		this.populateAlert(this._sites);
	}

	constructor(
		public alertCtrl: AlertController,
		public siteSelectionService: SiteSelectionService,
		private globals: GlobalVars
	) {}

	populateAlert(sites) {
		if (sites && sites.length) {
			for (var i=0; i<sites.length; i++) {
				this.alertInputs.push({
					type: 'radio',
					label: sites[i].Name,
					value: sites[i],
					//check first one if there are no selected sites
					checked: this.selectedSite ? (this.selectedSite.Id === sites[i].Id) : (i == 0)
				});
			}

			if (this.autoShow && sites.length > 1) {
				this.showSites();
			}
		}
	}

	selectSite = (site) => {
		this.selectedSite = site;
		this.siteSelectionService.selectSite(site);
		this.updateInputs(site);
		this.selectedSiteChange.emit(site);
	}

	updateInputs(site) {
		if (!site) {
			return;
		}

		for (let i=0; i<this.alertInputs.length; i++) {
			let inputValue = this.alertInputs[i].value;
			this.alertInputs[i].checked = inputValue.Id == site.Id ? true : false;
		}
	}

	showSites() {
		let alert = this.alertCtrl.create({
			enableBackdropDismiss: false,
			title: this.globals.getLabel('selectSite'),
			buttons: [{
				text: this.globals.getLabel('ok'),
				handler: this.selectSite
			}]
		});

		for (let i=0; i<this.alertInputs.length; i++) {
			alert.addInput(this.alertInputs[i]);
		}

		alert.present();
	}
}
