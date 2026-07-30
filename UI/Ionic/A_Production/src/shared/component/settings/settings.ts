import { Component } from '@angular/core';
import { ViewController, ModalController } from 'ionic-angular';
import { AuthenticationService } from '../../../shared/services/authentication-service';
import { SiteSelectionService } from '../../../shared/services/site-selection-service';

@Component({
	template: `
		<h2 class="username">{{currentUser}}</h2>
		<site-selection [sites]="sites$|async" [selectedSite]="site$|async"></site-selection>
		<ion-list>
			<ion-list-header>Account</ion-list-header>
			<button ion-item (click)="onSecurityClicked()" clear>Configuration</button>
			<ion-item (click)="logout()" class="logout"><ion-label color="secondary">Logout</ion-label></ion-item>
		</ion-list>
	`
})

export class SettingsComponent {
	private sites$;
	private site$;
	private currentUser;

	constructor(public viewCtrl: ViewController,
				private authService: AuthenticationService,
				private siteSelectionService: SiteSelectionService,
				private modalCtrl: ModalController) {
		this.sites$ = this.siteSelectionService.getSites();
		this.site$ = this.siteSelectionService.getSite();
		this.currentUser = this.authService.getCurrentUser();
	}

	ionDidLeave() {
	}

	onSecurityClicked() {
		let configModal = this.modalCtrl.create('ConfigPage', {
			editMode: true
		});
		configModal.present();
		this.close();
	}

	logout() {
		this.authService.logout();
		this.close();
	}

	close() {
		this.viewCtrl.dismiss();
	}
}
