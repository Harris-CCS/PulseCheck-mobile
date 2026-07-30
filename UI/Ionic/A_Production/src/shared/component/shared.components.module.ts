import { NgModule } from '@angular/core';
import { HeaderComponent } from './header/header';
import { SiteSelectionComponent } from './site-selection/site-selection';
import { PatientComponent } from './patient-row/patient-row';
import { LabResults } from './lab-results/results';
import { PatientSignupComponent } from './patient-signup/patient-signup';
import { IonicModule }  from 'ionic-angular';
import { PipesModule } from '../pipes/pipes.module';
import { SignupModal } from './patient-signup/signup-modal/signup-modal';
import { LockScreen } from './lock/lock';
import { PinDialog } from './pin-dialog/pin-dialog';
import { SettingsComponent } from './settings/settings';
import { FingerprintAIO } from '@ionic-native/fingerprint-aio';
import { HTTP } from "@ionic-native/http";
import { DirectivesModule } from '../directives/directives.module';
import { GroupListComponent } from './group-list/group-list';
import { SimpleOrderListComponent } from './simple-order-list/simple-order-list';
import { PicisSpinner } from './loader/loader';

@NgModule({
	declarations: [
		SiteSelectionComponent,
		PatientComponent,
		PatientSignupComponent,
		HeaderComponent,
		SettingsComponent,
		LockScreen,
		LabResults,
		SignupModal,
		PinDialog,
		GroupListComponent,
		SimpleOrderListComponent,
		PicisSpinner
	],
	imports: [
		IonicModule,
		PipesModule,
		DirectivesModule
	],
	providers: [
		FingerprintAIO,
    HTTP
	],
	entryComponents:[
		SignupModal,
		PinDialog,
		LockScreen,
		SiteSelectionComponent,
		SettingsComponent
	],
	exports: [
		SiteSelectionComponent,
		PatientComponent,
		PatientSignupComponent,
		LabResults,
		HeaderComponent,
		SettingsComponent,
		LockScreen,
		PinDialog,
		GroupListComponent,
		SimpleOrderListComponent
	]
})

export class SharedComponentsModule {}
