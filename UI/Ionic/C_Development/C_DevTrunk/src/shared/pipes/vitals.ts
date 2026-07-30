import { Pipe, PipeTransform } from '@angular/core';

@Pipe({name: 'vitals'})
export class Vitals implements PipeTransform {
    
    transform(items, action, options?): any {
        let result = [];
        
        if (!items || !action) {
            return;
        }
        switch (action) {
            case 'simpleList':
                return this.getSimpleList(items, options);
        
            case 'latest':
                return this.getLatestValues(items, options);
            
            case 'grid':
                return this.getGrid(items, options);

            case 'BPList':
                return this.getBPList(items, options);
        }
       
        return result;
    }

    private getLatestValues(items, options){
        for(let i = 0; i < items.length; i++){
            let item = items[i];
            let continue_searching: boolean = false;
            for(let tmp_sign of options){
                if(!tmp_sign.value){
                    continue_searching = true;
                    break;
                }
            }

            if(!continue_searching){
                return options;
            }else{
                for(let j = 0; j < options.length; j++){
                    let tmp_sign = options[j];
                    if(!options[j].value){
                        if(Array.isArray(tmp_sign.type)){
                            let sign_idx = tmp_sign.type.indexOf(item.Type);
                            if(sign_idx > -1){
                                if(!tmp_sign.values){
                                    tmp_sign.values = [];
                                }
                                tmp_sign.values[sign_idx] = item.Value;
                                if(tmp_sign.values[0] && tmp_sign.values[1]){
                                    tmp_sign.value = Array.from(tmp_sign.values);
                                    tmp_sign.values = undefined;
                                }
                            }
                        }else{
                            if(tmp_sign.type === item.Type){
                                tmp_sign.value = item.Value;
                                tmp_sign.colorCode = item.Style && item.Style.ColorCode;
                            }
                        }
                    }
                }
            }
        }

        return options;
    }

    private getGrid(items, options){
        let result = {};
        let vitals_types = options.types.map(item=>{
            return item.type
        });

        for(let item of items){
            let tmp_type = item.Type;
            let value;
            let style;

            if(['BP Systolic', 'BP Diastolic', 'MAP'].indexOf(tmp_type) > -1){
                tmp_type = 'BP';
            }
            let type_idx = vitals_types.indexOf(tmp_type);
            if(type_idx > -1){
                let date = (new Date(item.DateTime)).getTime();

                if(!result[date]){
                    result[date] = [];
                    result[date][vitals_types.length - 1] = undefined;
                }
                if(tmp_type === 'BP'){
                    value = result[date][type_idx] || { 
                        'value':'-/-',
                        'style': item.Style,
                        'time': item.DateTime
                    };
                    if (item.Type === "MAP" && item.Value != undefined && item.Value != ""){
                        value.secondValue = item.Value.toString();
                    }
                    let arr = value.value.split('/');
                    if(item.Type === 'BP Systolic' && arr[0] === '-'){
                        value.value = item.Value + "/" + arr[1];
                    } else if (item.Type === 'BP Diastolic'){
                        value.value = arr[0] + '/' + item.Value;
                    }
                    value.style = this.findHigherColor(value.style, item.Style);
                }else{
                    value = {
                        'value': item.Value,
                        'style': item.Style && item.Style.ColorCode,
                        'time': item.DateTime
                    }
                }
                result[date][type_idx] = value;
            }
        }

        return result;
    }

    private findHigherColor(style1, style2){
        if( style1 && style2){
            //one is black and the other one is yellow or red
            if([style1.ColorCode, style2.ColorCode].indexOf("X") != -1){
                return style1.ColorCode === "X" ? style2.ColorCode : style1.ColorCode;
            }else{
                return style1.ColorCode === "Y" ? style2.ColorCode : style2.ColorCode;
            }
        }

        return style1 && style1.ColorCode || style2 && style2.ColorCode;
    }

    private getSimpleList(items, options){
        let result = [];

        for(let item of items){
            
            if (options.type === item.Type && item.Value){
                result.push({
                    'value': parseInt(item.Value),
                    'style': item.Style && item.Style.ColorCode,
                    'dateTime': item.DateTime
                });
                if(options.limit && result.length >= options.limit){
                    break;
                }
            }
        }
        
        return result.reverse();
    }

    private getBPList(items, options){
        let result = {};
        let vitals = [];
        let count = 0;

        for(let item of items){
            if(['BP Systolic', 'BP Diastolic', 'MAP'].indexOf(item.Type) > -1){
                let date = (new Date(item.DateTime)).getTime();
                if(!result[date]){
                    if(options.limit && options.limit <= count){
                        return result;
                    }
                    result[date] = { 
                        'bps': 0,
                        'bpd': 0,
                        'map': 0,
                        'style': item.Style
                    };
                    count++;
                }

                if(item.Type === 'BP Systolic'){
                    result[date].bps = item.Value;
                } else if (item.Type === 'BP Diastolic') {
                    result[date].bpd = item.Value;
                } else {
                    result[date].map = item.Value;
                }
                result[date].style = this.findHigherColor(result[date].style, item.Style);
            }
        }

        return result;
    }
}