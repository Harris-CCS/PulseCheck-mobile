import { Component, Input, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'vitals-grid',
    templateUrl: 'vitals-grid.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class VitalsGridComponent {
    @Input() set onVitalsReceived(vitals) {
        this.vitals = vitals;
        this.dates = this.vitals ? Object.keys(this.vitals) : [];
        //sort descending
        this.dates.sort(function(a: number,b :number){
            return b-a;
        });

        if(Array.isArray(this.dates)){
            //Copy missing values from previous and add -value-
            for(let i = this.dates.length-2; i >= 0; i--){
                let previousItem = this.vitals[this.dates[i+1]];
                let currentItem = this.vitals[this.dates[i]];
                for(let j = 0; j < currentItem.length; j++){
                    let tmpItem = currentItem[j];

                    if (!tmpItem || !tmpItem.value || tmpItem.value === "-/-"){
                        let secondValue = tmpItem && tmpItem.secondValue;
                        
                        tmpItem = Object.assign({}, previousItem[j]);
                        if (tmpItem.value != "" && tmpItem.value != undefined && tmpItem.value.toString().substr(-1) != '-'){
                            tmpItem.value = "-" + tmpItem.value + "-";
                        }
                        if (secondValue){
                            tmpItem.secondValue = secondValue;
                        }
                        currentItem[j] = tmpItem; // if tmpItem as undefined to don't have a ref to currentItem[j]
                    }
                }
            }
        }
    };

    @Input() set onOrderChange(order){
        this.order = order;
        if(this.initialised){
            this.dates.reverse();
        }else{
            this.initialised = true;
        }
    }
    @Input() gridOptions;

    private vitals: Array<any> = [];
    private dates: Array<any>;
    private formattedDates: Array<any>
    private initialised: boolean = false;
    private order;

    constructor() {
    }
}
