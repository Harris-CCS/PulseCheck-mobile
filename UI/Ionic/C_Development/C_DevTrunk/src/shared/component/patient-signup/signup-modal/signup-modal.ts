import { Component } from '@angular/core';
import { NavParams, ViewController, LoadingController } from 'ionic-angular';
import { SignupService } from '../../../../shared/services/signup-service';
import { GlobalVars } from '../../../utils/globals';

@Component({
    selector: 'signup-modal',
    templateUrl: 'signup-modal.html',
    providers: [SignupService]
})

export class SignupModal {
    private patientName;
    private userName;
    private date;
    private availableRoles;
    private roleId;
    private canRegisterTime;
    private patient;
    private takeover: boolean;
    private assignedProvider: string;

    constructor(
        private viewCtrl: ViewController,
        private params: NavParams,
        private signupService: SignupService,
        public loadingCtrl: LoadingController,
        private globals: GlobalVars
    ) { 
        let tzoffset = (new Date()).getTimezoneOffset() * 60000; //offset in milliseconds
        
        this.date = (new Date(Date.now() - tzoffset)).toISOString();
        this.patient = this.params.get('patient');
        this.patientName = this.patient.FirstName + " " + this.patient.LastName;
        this.userName = this.params.get('userName');
        this.availableRoles = this.params.get('availableRoles');
        this.canRegisterTime = this.params.get('canRegisterTime');
        this.roleId = this.availableRoles[0] && this.availableRoles[0].id;
    }

    onRoleChanged() {
        let providers = this.patient.Providers;

        if (providers) {
            for (let i=0; i<providers.length; i++) {
                let provider = providers[i];

                if (provider.User && this.roleId == provider.Role.Id) {
                    this.takeover = true;
                    this.assignedProvider = provider.User.Initials;
                    return;
                }
            }
        }

        this.takeover = false;
        this.assignedProvider = '';
    }

    assign() {
        let loader = this.loadingCtrl.create({
            content: this.takeover ? this.globals.getLabel('takingOver') : this.globals.getLabel('signingUp'),
            cssClass: 'signal-complete'
        });
        
        loader.present();

        this.signupService.signup({
            date: (new Date(Date.parse(this.date))).toISOString(),
            roleId: this.roleId
        }, this.patient.Ibex).subscribe(data => {
            loader.setContent(this.globals.getLabel('done'));
            loader.setSpinner('bubbles');
            setTimeout(() => {
                loader.dismiss();
                this.dismiss(data);
            }, 1000);
        });
    }

    dismiss(data) {
        this.viewCtrl.dismiss(data);
    }
}
