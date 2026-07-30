import { Injectable } from '@angular/core';
import { Storage } from "../utils/storage";
import { AlertController } from 'ionic-angular';
import { Subject } from 'rxjs/Rx';
import { GlobalVars } from '../utils/globals';

@Injectable()
export class ServerConfigurationService {
    private key: string = "serverURL";
    private updates: Subject<any> = new Subject();

    constructor(
        private alertCtrl: AlertController,
        private globals: GlobalVars
    ) {}

    /*
    display an alert box for configuring the URL
     */
    show(notCancealable?:boolean, options?:any) {
        let buttons:Array<Object> = [
            {
                text: this.globals.getLabel('save'),
                handler: data => {
                    if (data && data.url) {
                    	//  (e.g. 'https://demo-mobile.picis.com:443/api')
                    	let tweaked = data.url.trim().toLowerCase();
                    	if (tweaked !== "/api") {
							if (tweaked.indexOf("http") < 0) {
								tweaked = "https://" + tweaked;
							}
							if (tweaked.indexOf("/api") == -1 || tweaked.length - tweaked.indexOf("/api") != 4) {
								// if it does not contain OR it does not end in "/api"
								tweaked = tweaked + "/api";
							}
						}

                        Storage.set(this.key, tweaked);
                    }
                    this.updates.next(data && data.url);
                    
                    if (options && options.onCloseCallback) {
                        options.onCloseCallback();
                    }
                }
            }
        ];
        if (!notCancealable) {
            buttons.unshift({
                    text: this.globals.getLabel('cancel'),
                    handler: data => {
                        if (options && options.onCloseCallback) {
                            options.onCloseCallback();
                        }
                    }
                });
        };
        let prompt = this.alertCtrl.create({
            title: options ? options.title : this.globals.getLabel('serverUrl'),
            message: options ? options.message : this.globals.getLabel('enterUrl'),
            enableBackdropDismiss: false,
            inputs: [
                {
                    name: 'url',
                    placeholder: this.globals.getLabel('urlPlaceholder'),
                    value: Storage.get(this.key)
                }
            ],
            buttons: buttons
        });
        prompt.present();
        return this.updates;
    }

    /*
    return the current stored value for the server URL
     */
    get() {
        return Storage.get(this.key) || "";
    }

    /*
    connect to an observable that checks if the server URL is changed
     */
    check() {
        return this.updates;
    }
}
