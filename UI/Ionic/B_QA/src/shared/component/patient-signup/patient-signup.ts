import { Component, Input, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from 'ionic-angular';
import { SignupModal } from './signup-modal/signup-modal';

@Component({
  	selector: 'patient-signup',
    templateUrl: 'patient-signup.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class PatientSignupComponent {
    private patientData;
	@Input() userInfo;
	@Input() rolePriorities;
  	@Input() set patient(data) {
        this.patientData = data;
        this.patientData.providers = this._processProviders(data.Providers);
    }

	constructor(
		private modalCtrl: ModalController,
		private cd: ChangeDetectorRef
    ) {}

	onTap() {
		if (this.userInfo.availableRoles && !this.patientData.providers.assignedToMe) {
			let signup = this.modalCtrl.create(SignupModal, {
				"patient": this.patientData,
				"userName": this.userInfo.FirstName + " " + this.userInfo.LastName,
				"availableRoles": this.userInfo.availableRoles,
				"canRegisterTime": this.userInfo.isDoctor
			});
	
			signup.onDidDismiss(data => {
				if (data) {
                    this.patientData.providers = this._processProviders(data.Providers);
                    data._dirty = true;
					Object.assign(this.patientData, this.patientData, data);
					this.cd.detectChanges();
				}
			});
			
			signup.present();
		}
	}

	private _processProviders(providers): any {
        if (!providers || !this.userInfo) {
            return;
        }

        //list of available roles for which the user can signup for
        let availableRoles = this.userInfo.availableRoles || [];
        //how many available role slots are already assigned
        let assignedNr = 0;
        //custom/filtered providers list
        let _providers:any = [];
		let assignedToMe = false;
        let assignedToMeAttending = false;
        let attendingPhysicianId;
        
        for (let i=0; i<providers.length; i++) {
            let user = providers[i].User;
            let role = providers[i].Role;
            
            if (user) {
                let prov:any = {role: ""};
                let isDoctor = role.Id == 'doctor';

                //count roles from the user category that are assigned
                if (availableRoles) {
                    for (let j=0; j<availableRoles.length; j++) {
                        if (availableRoles[j].id == role.Id) {
                            assignedNr++;
                            break;
                        }
                    }
                }

                //process role descriptions
                prov.role = this._getRoleDescription(role.Description.split(" "));
                prov.isUser = user.Id == this.userInfo.Id ? true : false;

                if (prov.isUser && !assignedToMe) {
					assignedToMe = true;
					isDoctor && (assignedToMeAttending = true);
                }

                isDoctor && (attendingPhysicianId = user.Id);
                prov.initials = user.Initials;
                prov.roleId = role.Id;
                _providers.push(prov);
            }

            //check if providers list is to large and trim it
            _providers = this._trimProviders(_providers);
        }

        _providers.availableSlots = assignedNr == availableRoles.length ? false : true;
		_providers.assignedToMe = assignedToMe;
        this.patientData.assignedToMeAttending = assignedToMeAttending;
        attendingPhysicianId && (this.patientData.attendingPhysicianId = attendingPhysicianId);
        
        return _providers;
    }

    private _getRoleDescription(roleDescr) {
        //role description is 1 word so extract first 3 letters
        if (roleDescr.length == 1) {
            return roleDescr[0].substring(0, 3);
        }

        let _role = "";
        //role decription is more than 2 words so extract first letter of each word
        for (let i=0; i<roleDescr.length; i++) {
            let descr = roleDescr[i];
            //for primary nurse use "R" instead of "P" to output "RN"
            _role += descr.toLowerCase() == "primary" ? "R" : descr.substring(0, 1);
        }

        return _role;
    }

    //convention: max 4 providers
    private _trimProviders(providers) {
        if (providers.length < 4) {
            return providers;
        }

        //no role priorities so return the first 4 providers
        if (!this.rolePriorities) {
            return providers.splice(4);
        }

        let aux:any = [];

        for (let j=0; j<this.rolePriorities.length; j++) {
            for (let i=0; i<providers.length; i++) {
                //add priority providers first
                if (providers[i].roleId == this.rolePriorities[j] && aux.length < 4) {
                    aux.push(providers[i]);
                    providers.splice(i, 1);
                    break;
                }
            }
        }

        //if there are still spots left, add non prio providers
        if (aux.length < 4) {
            aux = aux.concat(providers.splice(0, 4 - aux.length));
        }

        return aux;
    }
}
