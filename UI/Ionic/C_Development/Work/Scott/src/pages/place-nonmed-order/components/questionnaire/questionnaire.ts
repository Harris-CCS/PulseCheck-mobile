import { Component, Input, EventEmitter, Output, ViewChild, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { GlobalVars } from '../../../../shared/utils/globals';

@Component({
    selector: 'questionnaire',
    templateUrl: 'questionnaire.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class QuestionnaireComponent implements OnInit {
    private _valid;
    @Input() items;
    @ViewChild('questionnaireForm') form;
    @Output() validChange: EventEmitter<any> = new EventEmitter<any>();

    private queryTypes;

    constructor(
        public globals: GlobalVars
    ) {
        this.queryTypes = {
            TEXT: 'text', //text input
            CODE: 'code', //dropdown
            INSTRUCTION: 'instruction', //static text
            DATE: 'dateonly', //datepicker
            DATETIME: 'time', //datepicker + timepicker
            TIMEONLY: 'timeonly', //timepicker
            OTHER: 'other', //dropdown with free text option
            NUMBER: 'number', //numeric field
        }
    }

    onFreeTextChanged(option) {
        if (option.freeTextValue && option.freeTextValue.length) {
            option.selectorValue = null;
        }
    }

    onSelectorValueChanged(option) {
        if (option.selectorValue && option.selectorValue.length) {
            option.freeTextValue = null;
        }
    }

    ngOnInit() {
        this.form.valueChanges.debounceTime(300).subscribe(data => {
            if (this.form.valid != this._valid) {
                //notify parent when something changes in the questionnaire
                this._valid = this.form.valid;
                this.validChange.emit(this._valid);
            }
        });

        if (!this.items.length) {
            setTimeout(() => {
                this._valid = true;
                this.validChange.emit(this._valid);
            }, 300);
        }
    }
}
