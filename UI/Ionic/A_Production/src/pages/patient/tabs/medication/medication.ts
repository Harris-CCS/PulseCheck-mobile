import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { PatientDetailsService } from './../../services/patient-details.service';

/**
 * Generated class for the MedicationPage page.
 *
 * See http://ionicframework.com/docs/components/#navigation for more info
 * on Ionic pages and navigation.
 */

@IonicPage()
@Component({
	selector: 'page-medication',
	templateUrl: 'medication.html'
})

export class MedicationPage {
	private patient;
	private userInfo;
	private medications$;
	rolePriorities: any;

	constructor(
		public navCtrl: NavController,
		public navParams: NavParams,
		private patientService: PatientDetailsService
	) {
		this.patient = this.navParams.data.patient;
		this.userInfo = this.navParams.data.userInfo;
		this.rolePriorities = this.navParams.data.rolePriorities;
		this.medications$ = this.patientService.getMedicationOrders();
	}

	onAcknowledge(order) {
		this.patientService.acknowledgeOrder(order, this.patient.Ibex, this.userInfo);
	}
}
