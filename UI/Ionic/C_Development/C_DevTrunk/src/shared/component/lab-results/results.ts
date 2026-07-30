import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from 'ionic-angular';
import { GlobalVars } from '../../utils/globals';

@Component({
  	selector: 'lab-results',
	templateUrl: 'results.html',
	changeDetection: ChangeDetectionStrategy.OnPush
})

export class LabResults {
  	@Input() patient;

  	constructor(
		private modalCtrl: ModalController,
		private globals: GlobalVars
	) {}

	labResultsClicked() {
		if (this.patient.assignedToMeAttending && this.patient.orderIndicators) {
			this.patient.orderIndicators.status = null;
		}

		let results = this.modalCtrl.create('LabResultsModal', {
			"patientId": this.patient.Ibex,
			"patientName": this.patient.FirstName + " " + this.patient.LastName
		});

		results.present();
	}
	
}
