import { Component, EventEmitter, Output, Input, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ModalController } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';

@Component({
	selector: 'tracking-board-list',
	templateUrl: 'tracking-board-list.html',
	changeDetection: ChangeDetectionStrategy.OnPush
})

export class TrackingBoardList {
	@Output() onPatientSelect = new EventEmitter<any>();
	@Input() patients;
	@Input() userInfo;
	@Input() rolePriorities;

	constructor(
		private modalCtrl: ModalController,
		private globals: GlobalVars,
		private cd: ChangeDetectorRef
	) {}

	refresh(patient) {
		for (let i=0; i<this.patients.length; i++) {
			if (patient.Ibex == this.patients[i].Ibex) {
				this.patients.splice(i, 1, Object.assign({}, patient));
				break;
			}
		}

		this.cd.detectChanges();
	}

	onOrderMeds(patient) {
		this.modalCtrl.create('place-order', {
			patientId: patient.Ibex,
			patientName: patient.DisplayName || (patient.FirstName + ' ' + patient.LastName),
			attendingPhysicianId: patient.attendingPhysicianId
		}).present();
	}

	onOrderNonMeds(patient) {
		this.modalCtrl.create('place-nonmed-order', {
			patientId: patient.Ibex,
			patientName: patient.DisplayName || (patient.FirstName + ' ' + patient.LastName),
			userId: this.userInfo.Id,
			attendingPhysicianId: patient.attendingPhysicianId
		}).present();
	}
	
	trackById(index, item) {
		return item.Ibex;
	}
}
