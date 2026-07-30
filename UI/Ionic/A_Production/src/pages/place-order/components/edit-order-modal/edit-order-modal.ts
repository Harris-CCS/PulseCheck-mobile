import { Component, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { NavParams, ViewController, IonicPage } from 'ionic-angular';
import { GlobalVars } from '../../../../shared/utils/globals';
import { OrderService } from '../../../../shared/services/order-service';

@IonicPage()
@Component({
    selector: 'edit-order-modal',
    templateUrl: 'edit-order-modal.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class EditOrderModal {
    private order;
    private dose;
    private unit;
    private route;
    private notes;
    private availableUnits;
    private availableRateUnits;
    private availableRoutes;
    private scheduleOptions;
    private schedule;
    private repeat;
    // private rate;
    // private rateUnit;
    private interactions;
    private reactions;
    private fieldAuth;
    private indicationOptions;
    private indication;

    constructor(
        private viewCtrl: ViewController,
        private params: NavParams,
        private globals: GlobalVars,
        private ordersService: OrderService,
        private cd: ChangeDetectorRef
    ) {
        let order = this.params.get('order');
        this.fieldAuth = this.ordersService.getFieldAuthorizations();
        this.availableUnits = this.ordersService.getAvailableUnits();
        // this.availableRateUnits = this.ordersService.getAvailableUnits().slice();
        this.availableRoutes = this.ordersService.getAvailableRoutes();
        this.scheduleOptions =  this.ordersService.getAvailableScheduleOptions();
        this.indicationOptions = this.ordersService.getIndicationOptions();
        this.interactions = this._cloneOverrides(order.Interactions, false);
        this.reactions = this._cloneOverrides(order.Reactions, true);
        this.order = order;
        this.setDefaultValues();
    }

    setDefaultValues() {
        if (!this.order) {
            return;
        }

        this.dose = this.order.Dose || this.order.DefaultDose;
        this.unit = this.order.Unit || this.order.DefaultUnit;
        this.route = this.order.Route || this.order.DefaultRoute;
        this.notes = this.order.Notes;
        this.schedule = this.order.Time;
        this.repeat = this.order.Repeat;
        // this.rate = this.order.Rate;
        // this.rateUnit = this.order.RateUnit;
        this.indication = this.order.Indication;

        setTimeout(() => {
            this.cd.detectChanges();
        }, 0)
    }

    onCancelClicked() {
        this.dismiss(); 
    }

    onOkClicked() {
        //format interactions and reactions and concat them later for a single overrides array
        let interactions = this._formatOverrides(this.interactions);
        let reactions = this._formatOverrides(this.reactions);

        Object.assign(this.order, this.order, {
            Dose: this.dose,
            Unit: this.unit,
            Route: this.route,
            Notes: this.notes,
            Time: this.schedule,
            Repeat: this.repeat,
            // Rate: this.rate,
            // RateUnit: this.rateUnit,
            Indication: this.indication,
            Interactions: this.interactions,
            Reactions: this.reactions,
            Overrides: interactions.concat(reactions)
        });

        this.dismiss(true); 
    }

    _formatOverrides(overrides) {
        let list = [];

        //combine the selected overrides with the free text in one array
        for (let i=0; i<overrides.length; i++) {
            let override = overrides[i].override;

            if (overrides[i].availableOverrideOptions.freeTextOverride) {
                override.Overrides.push(overrides[i].availableOverrideOptions.freeTextOverride);
            }

            if (override.Overrides.length) {
                list.push(Object.assign({}, {
                    Dnum: override.Dnum,
                    ApplyToAll: override.ApplyToAll,
                    Overrides: override.Overrides
                }));
            }
        }

        return list;
    }

    onSelect(option, override) {
        if (option.selected) {
            override.override.Overrides.push(option.Text);
        } else {
            let idx = override.override.Overrides.indexOf(option.Text);
            (idx > -1) && override.override.Overrides.splice(idx, 1);
        }

        //remove when https://github.com/angular/angular/issues/6005 is fixed
        setTimeout(() => {
            this.cd.detectChanges();
        }, 0);
    }

    onFreeText() {
        //remove when https://github.com/angular/angular/issues/6005 is fixed
        this.cd.detectChanges();
    }

    dismiss(data?) {
        this.viewCtrl.dismiss(data);
    }

    private _cloneArray(list) {
        let clonedArray = [];
        
        for (let i=0; i<list.length; i++) {
            clonedArray.push(Object.assign({}, list[i]));
        }

        return clonedArray;
    }

    private _cloneOverrides(overrides, isAllergy) {
        let clonedOverrides = [];

        for (let i=0; i<overrides.length; i++) {
            let override = overrides[i];
            let availableOverrideOptions;

            if (override.availableOverrideOptions) {
                //clone custom override options for editing
                availableOverrideOptions = this._cloneArray(override.availableOverrideOptions);
                availableOverrideOptions.freeTextOverride = override.availableOverrideOptions.freeTextOverride;
            } else {
                //create custom override options
                availableOverrideOptions = this._cloneArray(
                    isAllergy ? 
                        this.ordersService.getAvailableAllergyOverrides() : 
                        this.ordersService.getAvailableMedicationOverrides()
                    );
            }

            //custom override obj
            clonedOverrides.push(Object.assign({}, overrides[i], {
                availableOverrideOptions: availableOverrideOptions,
                override: {
                    hasApplyToAll: override.override.hasApplyToAll,
                    Dnum: override.override.Dnum,
                    ApplyToAll: override.override.ApplyToAll,
                    Overrides: override.override.Overrides.slice()
                }
            }));
        }

        return clonedOverrides;
    }
}
