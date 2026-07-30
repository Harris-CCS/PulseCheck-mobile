import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from '../../../shared/providers/pulse-http-client/pulse-http-client';

@Injectable()
export class PlaceOrderService {
    private originalQuickList;
    private originalMostUsed;
    private originalGroupsMap = {};
    private originalSearchMap = {};

	constructor(
		private requestProvider: PulseHttpClientProvider
    ) {}

    fetchMedications() {
        return this.requestProvider.request(
            PulseHttpClientProvider.RequestType.GET,
            '/site/pathways/meds'
        ).map(data => {
            return data;
        });
    }

    fetchQuickList(patientId) {
        return this.requestProvider.request(
            PulseHttpClientProvider.RequestType.GET, '/patient/' + patientId + '/meds/quicklist'
        ).map(data => {
            //cache original data
            this.originalQuickList = data;
            return this._normalizeMeds(data, true);//clone original data so we don't alter it
        });
    }

    fetchMostUsed(patientId) {
        return this.requestProvider.request(
            PulseHttpClientProvider.RequestType.GET, '/patient/' + patientId + '/meds/mostused'
        ).map(data => {
            //cache original data
            this.originalMostUsed = data;
            return this._normalizeMeds(data, true);//clone original data so we don't alter it
        });
    }

    searchMedications(str: string) {
        str = str && str.trim();
        return str && this.requestProvider.request(
            PulseHttpClientProvider.RequestType.GET, '/site/meds/search?brand=' + str
        ).map(data => {
            //clean cached groups
            this.originalSearchMap = {};
            return this._normalizeSearch(data);//return custom structure
        });
    }

    fetchGroup(patientId, order) {
        order.loading = true;

        let fetchGroup$ = this.requestProvider.request(PulseHttpClientProvider.RequestType.GET, '/patient/' + patientId + '/orders/group/' + order.Num).share();

        fetchGroup$.subscribe(data => {
            if (!data.Medications) {
                data.Medications = [];
            }

            //mark it as loaded
            data.loading = false;
            //mark it for refresh in collapsible list
            data.refresh = true;
            //cache original data so we can restore if cancel or order is successfully placed
            this._addToGroupMap(order, data.Medications);
            //clone so we don't alter original data
            data.Medications = this._normalizeMeds(data.Medications);
            //trigger update in the component
            Object.assign(order, order, data);
        }, error => {
            Object.assign(order, order, {
                Medications: [],
                loading: false,
                refresh: true
            });
        });

        return fetchGroup$;
    }

    fetchBrandGroup(patientId, order) {
        order.loading = true;
        
        let fetchGroup$ = this.requestProvider
        .request(PulseHttpClientProvider.RequestType.GET, '/patient/' + patientId + '/meds/brands/' + order.Name)
        .share();

        fetchGroup$.subscribe(data => {
            //cache loaded group for restoring purposes
            this._addToSearchMap(order, data);
            //trigger update in the component
            Object.assign(order, order, {
                loading: false,//mark it as loaded
                refresh: true, //mark it for refresh in collapsible list
                Medications: this._normalizeMeds(data)//clone so we don't alter original data
            });
        }, error => {
            Object.assign(order, order, {
                Medications: [],
                loading: false,
                refresh: true
            });
        });

        return fetchGroup$;
    }

    placeMedOrder(order, patientId) {
        return this.requestProvider.request(
            PulseHttpClientProvider.RequestType.POST, '/patient/' + patientId + '/order/meds',
            Object.assign({}, order, {
                MedOrders: this._cleanMedPayload(order.MedOrders)
            })
        );
    }

    getOriginalQuickList() {
        //get original data
        return this._normalizeMeds(this.originalQuickList);
    }

    getOriginalMostUsed() {
        //get original data
        return this._normalizeMeds(this.originalMostUsed);
    }

    getOriginalGroups(search?) {
        //get original data
        let mapName = search ? 'originalSearchMap' : 'originalGroupsMap';
        
        for (let prop in this[mapName]) {
            let origData = this[mapName][prop];
            if (origData && this[mapName].hasOwnProperty(prop)) {
                Object.assign(origData.order, origData.order, {
                    Medications: this._normalizeMeds(origData.meds),
                    refresh: !origData.order.refresh
                })
            }
        }
    }

    private _addToSearchMap(order, meds) {
        //cache expanded search items
        this.originalSearchMap[order.Name] = {
            order: order,
            meds: meds
        };
    }

    private _addToGroupMap(order, meds) {
        //cache expanded group items
        this.originalGroupsMap[order.Num] = {
            order: order,
            meds: meds
        };
    }

    private _normalizeMeds(meds, qlType?) {
        //clone and alter the object structure to better suit our needs
        let normalizedMeds = [];

        if (!meds) {
            return normalizedMeds;
        }

        for (let i=0; i<meds.length; i++) {
            normalizedMeds.push(this._createNormalizedMed(meds[i], qlType));
        }

        return normalizedMeds;
    }

    private _createNormalizedMed(med, qlType?) {
        //we need a custom uniform structure for components and overrides
        let info = this._extractNormalizedInfo(med);
        
        return {
            Components: info.components,
            DefaultDose: med.DefaultDose,
            DefaultRoute: med.DefaultRoute,
            DefaultUnit: med.DefaultUnit,
            Dose: med.Dose || "",
            HasIndication: med.HasIndication,
            Id: med.Id,
            Indication: med.indication || "",
            Interactions: info.interactions,
            Name: med.Name,
            Notes: med.Notes || "",
            Overrides: [],
            // Rate: med.Rate || "",
            // RateUnit: med.RateUnit || "",
            Reactions: info.reactions,
            Repeat: med.Repeat || "",
            Route: med.Route || "",
            Unit: med.Unit || "",
            Time: med.Schedule || "",
            isQuickListType: qlType,
            hasExtraInfo: info.interactions.length || info.reactions.length || (info.components.length > 1)
        }
    }

    private _extractNormalizedInfo(med) {
        let info = {
            interactions: [],
            reactions: [],
            components: []
        }

        if (med.Components) {
            for (let i=0; i<med.Components.length; i++) {
                let component = med.Components[i];
                info.components.push({
                    ActiveName: component.ActiveName,
                    EnteredDose: component.EnteredDose,
                    EnteredUnit: component.EnteredUnit && component.EnteredUnit.toLowerCase(),
                    BrandName: component.BrandName,
                    DrugForm: component.DrugForm,
                    DrugRoute: component.DrugRoute,
                    DrugStrength: component.DrugStrength
                });

                //reactions and interactions are in component so extract them to an upper level
                info.reactions = info.reactions.concat(this._normalizeOverrides(component.Reactions));
                info.interactions = info.interactions.concat(this._normalizeOverrides(component.Interactions));
            }
        } else {
            //reactions and interactions clone and normalize
            info.reactions = this._normalizeOverrides(med.Reactions);
            info.interactions = this._normalizeOverrides(med.Interactions);
        }

        return info;
    }

    private _normalizeOverrides(overrides) {
        let normalizedOverrides = [];

        if (overrides) {
            for (let i=0; i<overrides.length; i++) {
                let medOverride = overrides[i];
                normalizedOverrides.push({
                    interaction: medOverride.interaction,
                    severity: medOverride.sevtxt && medOverride.sevtxt.toLowerCase(),
                    drug: medOverride.drug,
                    override: {
                        Dnum: medOverride.dnum,
                        hasApplyToAll: !i && overrides.length > 1,
                        ApplyToAll: false,
                        Overrides: []
                    }
                });
            }
        }

        return normalizedOverrides;
    }

    private _normalizeSearch(data) {
        let normalizedSearchItems = [];

        if (data) {
            for (let i=0; i<data.length; i++) {
                normalizedSearchItems.push({
                    Name: data[i],
                    Medications: null,
                    Num: i+1
                });
            }
        }

        return normalizedSearchItems;
    }

    private _cleanMedPayload(medications) {
        //we don't need to send all the data and custom obj structures
        let cleanMedications = [];

        for (let i=0; i<medications.length; i++) {
            let med = medications[i];

            cleanMedications.push({
                Dose: med.Dose,
                Id: med.Id,
                Indication: med.Indication,
                Name: med.Name,
                Notes: med.Notes,
                Overrides: med.Overrides, //merged interactions and reactions
                // Rate: med.Rate,
                // RateUnit: med.RateUnit,
                Repeat: med.Repeat,
                Route: med.Route,
                Unit: med.Unit,
                Time: med.Time
            });
        }

        return cleanMedications;
    }
}
