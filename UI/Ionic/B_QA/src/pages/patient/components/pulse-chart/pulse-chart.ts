import { Component, Input, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Chart } from 'chart.js';
import { IsToday as IsTodayPipe } from './../../../../shared/pipes/isToday';


@Component({
    selector: 'pulse-chart',
    templateUrl: 'pulse-chart.html',
    providers: [
        DatePipe,
        IsTodayPipe
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PulseChartComponent {
    @ViewChild('chartCanvas') chartCanvas;
    @ViewChild('YCanvas') YCanvas;
    @ViewChild('scrollContainer') scrollContainer;

    @Input() title;
    @Input() minY;
    @Input() maxY;
    @Input() set onVitalsReceived(vitals) {
        let tempMin;
        let tempMax;
        vitals = Array.isArray(vitals) ? vitals : [];
        
        this.values = vitals.map(vital => {
            return vital.value;
        });

        this.backgroundColors = vitals.map(vital => {
            let color = "#000";
            switch(vital.style){
                case 'Y':
                    color = '#faba59';
                    break
                case 'R':
                    color = '#cc3e3d';
            }
            
            return color;
        });

        for (let i = 0; i < vitals.length; i++) {
            this.labels.push((this.formatDate((new Date(vitals[i].dateTime)).getTime())).split(" "));
        }

        if (typeof this.minY != 'number') {
            tempMin = this.values.reduce(function(a, b) {
                return Math.min(a, b);
            });
        } 

        if (typeof this.maxY != 'number') {
            tempMax = this.values.reduce(function (a, b) {
                return Math.max(a, b);
            });
        }

        if (!(typeof this.minY == 'number' &&  typeof this.maxY == 'number')) {
            this.adjustMinMax(tempMin, tempMax);
        }

        this.chartWidth = vitals.length * this.stepWidth;
    };

    private chartWidth = 0;
    private stepWidth = 65;
    private lineChart;
    private labels: Array<any> = [];
    private values: Array<any> = [];
    private backgroundColors: Array<any> = [];
    private yLines = 3;
    private chartYWidth = 0;
    private chartYHeight = 0;
    private stepSize;

    constructor(private datePipe: DatePipe, private todayPipe: IsTodayPipe) {
    }

    adjustMinMax(tempMin, tempMax) {
        let split = typeof tempMin == 'number' &&  typeof tempMax == 'number';
        (typeof tempMin != 'number') && (tempMin = this.minY);
        (typeof tempMax != 'number') && (tempMax = this.maxY);
        let diff = tempMax - tempMin;
        let aux = Math.ceil(diff / this.yLines);
        let newDiff = split ? (((aux * this.yLines) - diff) / 2) : ((aux * this.yLines) - diff);

        if (!this.minY) {
            this.minY = diff % this.yLines == 0 ? tempMin : (tempMin - Math.trunc(newDiff));
        }

        if (!this.maxY) {
            this.maxY = diff % this.yLines == 0 ? tempMax : (tempMax + Math.ceil(newDiff));
        }

        if (this.maxY == this.minY) {
            this.maxY += this.yLines;
            this.minY -= this.yLines;
        }

        this.stepSize = ((this.maxY - this.minY) / this.yLines);
    }

    formatDate(timestamp) {
        let date = new Date(parseInt(timestamp));
        let dateFormat;

        if (this.todayPipe.transform(timestamp)) {
            dateFormat = 'HH:mm'
        } else {
            dateFormat = 'EEE HH:mm';
        }

        return this.datePipe.transform(date, dateFormat);
    }

    move(event){
        event.stopPropagation();
    }

    ngAfterViewInit() {
        let that = this;

        this.lineChart = new Chart(this.chartCanvas.nativeElement, {
            type: 'line',
            data: {
                labels: this.labels,
                datasets: [
                    {
                        label: this.title,
                        data: this.values,
                        pointBackgroundColor: this.backgroundColors,
                        backgroundColor: 'rgba(255,255,255,0.1)',
                        borderColor: 'rgba(148,159,177,1)',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: 'rgba(148,159,177,0.8)',
                        pointRadius: 6,
                        pointHoverRadius: 8
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                legend: {
                    display: false
                },
                scales: {
                    yAxes: [{
                        offset: false,
                        gridLines: {
                            display: true,
                            color: "#e5e5e5"
                        },
                        ticks: {
                            fontSize: 10,
                            labelOffset: 5,
                            min: this.minY,
                            max: this.maxY,
                            stepSize: this.stepSize
                        }
                    }],
                    xAxes: [{
                        ticks: {
                            fontSize: 10
                        },
                        gridLines: {
                            display: false
                        }
                    }]
                },
                 animation: {
                    onComplete: function (animation) {
                        //Copy the Y-axis
                        let sourceChart = this.chart;
                        let sourceCanvas = sourceChart.canvas;
                        let copyWidth = Math.floor((sourceChart.scales['y-axis-0'].width - 10) * (sourceCanvas.height / 160));
                        let copyHeight = Math.floor(sourceCanvas.height);
                        if (that.chartYWidth != copyWidth || that.chartYHeight != copyHeight) {
                            that.chartYWidth = copyWidth;
                            that.chartYHeight = copyHeight;
                            let targetCtx = that.YCanvas.nativeElement.getContext("2d");

                            targetCtx.canvas.width = copyWidth;
                            targetCtx.canvas.height = sourceCanvas.height;
                            targetCtx.drawImage(sourceCanvas, 0, 0, copyWidth, copyHeight, 0, 0, copyWidth, copyHeight);
                            that.scrollContainer.nativeElement.scrollLeft = sourceCanvas.width;
                        }
                    }
                }
            }

        });
    }

    ngOnDestroy() {
        this.lineChart && this.lineChart.destroy();
    }
}
