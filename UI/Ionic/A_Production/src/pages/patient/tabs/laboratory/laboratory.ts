import { Component } from '@angular/core';
import { IonicPage, NavParams } from 'ionic-angular';
import { PatientDetailsService } from './../../services/patient-details.service';

/**
 * Generated class for the LaboratoryPage page.
 *
 * See http://ionicframework.com/docs/components/#navigation for more info
 * on Ionic pages and navigation.
 */

@IonicPage()
@Component({
	selector: 'page-laboratory',
	templateUrl: 'laboratory.html',
})

export class LaboratoryPage {
	private orders$;
	private patient: any;
	private userInfo: any;
	private rolePriorities: any;

	constructor(
		private patientService: PatientDetailsService,
		public navParams: NavParams
	) {
		this.orders$ = this.patientService.getNonMedicationOrders();
		this.patient = this.navParams.data.patient;
		this.userInfo = this.navParams.data.userInfo;
		this.rolePriorities = this.navParams.data.rolePriorities;
	}
}
