import { IsToday } from './../../../../shared/pipes/isToday';
import { Component, ViewChild, Input, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Chart } from 'chart.js';
import { IsToday as IsTodayPipe } from './../../../../shared/pipes/isToday';

//TODO: investigate why extends doesn't properly work
Chart.defaults.rangeBar = Chart.defaults.bar;
Chart.controllers.rangeBar = Chart.controllers.bar.extend({
    calculateBarValuePixels: function (datasetIndex, index) {
        let me = this;
        let chart = me.chart;
        let meta = me.getMeta();
        let scale = me.getValueScale();
        let datasets = chart.data.datasets;
        //Use a range object { min: [Number], max: [Number] } instead of
        //a single value
        let value = Number(datasets[datasetIndex].data[index].max) - Number(datasets[datasetIndex].data[index].min);
        let stacked = scale.options.stacked;
        let stack = meta.stack;
        //Use the min value of the range object
        let start = Number(datasets[datasetIndex].data[index].min);
        let i, imeta, ivalue, base, head, size;

        if (stacked || (stacked === undefined && stack !== undefined)) {
            for (i = 0; i < datasetIndex; ++i) {
                imeta = chart.getDatasetMeta(i);
                if (imeta.bar &&
                    imeta.stack === stack &&
                    imeta.controller.getValueScaleId() === scale.id &&
                    chart.isDatasetVisible(i)) {
                    ivalue = Number(datasets[i].data[index].max);
                    if ((value < 0 && ivalue < 0) || (value >= 0 && ivalue > 0)) {
                        start += ivalue;
                    }
                }
            }
        }
        base = scale.getPixelForValue(start);
        head = scale.getPixelForValue(start + value);
        size = (head - base) / 2;

        return {
            size: size,
            base: base,
            head: head,
            center: head + size / 2
        };
    },
    draw: function () {
        let me = this;
        let chart = me.chart;
        let elements = me.getMeta().data;
        let dataset = me.getDataset();
        let ilen = elements.length;
        let i = 0;
        let d;

        
        Chart.helpers.canvas.clipArea(chart.ctx, chart.chartArea);

        for (; i < ilen; ++i) {
            d = dataset.data[i];
            
            if (d && !isNaN(d.min) && !isNaN(d.max)) {
                elements[i].draw();
            }
        }
        
        Chart.helpers.canvas.unclipArea(chart.ctx);
    }
});
//Method use for adding the radius part
Chart.elements.Rectangle.prototype.draw = function() {
    
    let ctx = this._chart.ctx;
    let vm = this._view;
    let left, right, top, bottom, signX, signY, borderSkipped, radius;
    let borderWidth = vm.borderWidth;
    let nextCornerId = 0;
    let nextCorner;
    // Set Radius Here
    // If radius is large enough to cause drawing errors a max radius is imposed
    let cornerRadius = 10;

    if (!vm.horizontal) {
        // bar
        left = vm.x - vm.width / 2;
        right = vm.x + vm.width / 2;
        top = vm.y;
        bottom = vm.base;
        signX = 1;
        signY = bottom > top? 1: -1;
        borderSkipped = vm.borderSkipped || 'bottom';
    } else {
        // horizontal bar
        left = vm.base;
        right = vm.x;
        top = vm.y - vm.height / 2;
        bottom = vm.y + vm.height / 2;
        signX = right > left? 1: -1;
        signY = 1;
        borderSkipped = vm.borderSkipped || 'left';
    }

    // Canvas doesn't allow us to stroke inside the width so we can
    // adjust the sizes to fit if we're setting a stroke on the line
    if (borderWidth) {
        // borderWidth shold be less than bar width and bar height.
        let barSize = Math.min(Math.abs(left - right), Math.abs(top - bottom));
        borderWidth = borderWidth > barSize? barSize: borderWidth;
        let halfStroke = borderWidth / 2;
        // Adjust borderWidth when bar top position is near vm.base(zero).
        let borderLeft = left + (borderSkipped !== 'left'? halfStroke * signX: 0);
        let borderRight = right + (borderSkipped !== 'right'? -halfStroke * signX: 0);
        let borderTop = top + (borderSkipped !== 'top'? halfStroke * signY: 0);
        let borderBottom = bottom + (borderSkipped !== 'bottom'? -halfStroke * signY: 0);
        // not become a vertical line?
        if (borderLeft !== borderRight) {
            top = borderTop;
            bottom = borderBottom;
        }
        // not become a horizontal line?
        if (borderTop !== borderBottom) {
            left = borderLeft;
            right = borderRight;
        }
    }

    ctx.beginPath();
    ctx.fillStyle = vm.backgroundColor;
    ctx.strokeStyle = vm.borderColor;
    ctx.lineWidth = borderWidth;

    // Corner points, from bottom-left to bottom-right clockwise
    // | 1 2 |
    // | 0 3 |
    let corners = [
        [left, bottom],
        [left, top],
        [right, top],
        [right, bottom]
    ];

    // Find first (starting) corner with fallback to 'bottom'
    let borders = ['bottom', 'left', 'top', 'right'];
    let startCorner = borders.indexOf(borderSkipped, 0);
    if (startCorner === -1) {
        startCorner = 0;
    }

    function cornerAt(index) {
        return corners[(startCorner + index) % 4];
    }

    // Draw rectangle from 'startCorner'
    let corner = cornerAt(0);
    ctx.moveTo(corner[0], corner[1]);

    for (let i = 1; i < 4; i++) {
        corner = cornerAt(i);
        nextCornerId = i+1;
        if(nextCornerId == 4){
            nextCornerId = 0
        }

        nextCorner = cornerAt(nextCornerId);

        let width = corners[2][0] - corners[1][0];
        let height = corners[0][1] - corners[1][1];
        let x = corners[1][0];
        let y = corners[1][1];
        
        let radius = cornerRadius;
        
        // Fix radius being too large
        if(radius > height/2){
            radius = height/2;
        }if(radius > width/2){
            radius = width/2;
        }

        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);

    }

    ctx.fill();
    if (borderWidth) {
        ctx.stroke();
    }
}; 

@Component({
    selector: 'blood-chart',
    templateUrl: 'blood-chart.html',
    providers: [
        DatePipe
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class BloodChartComponent {
    @ViewChild('chartCanvas') barCanvas;
    @ViewChild('YCanvas') YCanvas;
    @ViewChild('scrollContainer') scrollContainer;

    @Input() set onVitalsReceived(vitals) {
        for(let timestamp in vitals){
            let bpd = Number(vitals[timestamp].bpd) || 0;
            let bps = Number(vitals[timestamp].bps) || 0;
            let mapV= Number(vitals[timestamp].map) || 0;

            this.labels.push((this.formatDate(timestamp)).split(" "));
            this.values.push({
                min: bpd,
                max: bps
            });
                
            this.minY = this.minY === undefined ? bpd : Math.min(this.minY, bpd);
            this.maxY = this.maxY === undefined ? bps : Math.max(this.maxY, bps);

            let color = "rgba(0, 0, 0, 1)";
            //TODO: move colors to a global space
            switch(vitals[timestamp].style){
                case 'Y':
                    color = '#faba59';
                    break
                case 'R':
                    color = '#cc3e3d';
            }
            this.backgroundColors.push(color);
            this.mapValues.push(mapV);
        }
        //reverse all values

        this.values.reverse();
        this.labels.reverse();
        this.backgroundColors.reverse();
        this.chartWidth = this.values.length * this.stepWidth;
    };
    
    private labels: Array<any> = [];
    private values: Array<object> = [];
    private mapValues: Array<any> = [];
    private backgroundColors: Array<string> = [];
    private barChart: Chart;
    private minY: number;
    private maxY: number;
    private chartWidth = 0;
    private stepWidth = 65;
    private chartStepSize = 5;
    private yLines = 4;
    private chartYWidth = 0;
    private chartYHeight = 0;

    constructor(private datePipe: DatePipe) {
    }

    ngAfterViewInit(){
        let that = this;
        let minY = this.minY !== undefined ? Math.ceil((this.minY) / 10) * 10 - 10 : 0;
        let maxY = this.maxY !== undefined ? Math.ceil((this.maxY + 1) / 10) * 10 : 10;
        let stepSize = this.calculateStepSize(minY, maxY);

        this.barChart = new Chart(this.barCanvas.nativeElement, {
            type: 'rangeBar',
            data: {
                labels: this.labels,
                datasets: [
                    {
                        label: 'Blood Systolic',
                        data: this.values,
                        backgroundColor: this.backgroundColors
                    },
                    {
                        type: 'line',
                        label: 'MAP',
                        borderColor: "#cc3e3d",
                        borderWidth: 2,
                        fill: true,
                        data: this.mapValues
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
                    yAxes:[{
                        offset: false,
                        gridLines: {
                            display: true,
                            color: "#e5e5e5"
                        },
                        ticks: {
                            fontSize: 10,
                            labelOffset : 10,
                            min: minY,
                            max: maxY,
                            stepSize: stepSize
                        }
                    }],
                    xAxes: [{
                        barThickness: 10,
                        ticks: {
                            fontSize: 10
                        },
                        gridLines: {
                            display: false,
                            color: "#e5e5e5"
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
                        if(that.chartYWidth != copyWidth || that.chartYHeight != copyHeight){
                            that.chartYWidth = copyWidth;
                            that.chartYHeight = copyHeight;
                            let targetCtx = that.YCanvas.nativeElement.getContext("2d");

                            targetCtx.canvas.width = copyWidth;
                            targetCtx.canvas.height = sourceCanvas.height;
                            targetCtx.drawImage(sourceCanvas, 0, 0, copyWidth, copyHeight, 0, 0, copyWidth, copyHeight);
                            that.scrollContainer.nativeElement.scrollLeft = sourceCanvas.width;
                        }
                    }
                },

                tooltips: {
                    callbacks: {
                        label: function (tooltipItem, data) {
                            let index = tooltipItem.index;
                            let itemData = data.datasets[0].data[index];
                            
                            return itemData ? 'BP: ' + itemData.max + "/" + itemData.min : "";
                        }
                    }
                },

                layout: {
                    padding: {
                        left: 0,
                        right: 0,
                        top: 0,
                        bottom: 0
                    }
                }
            }

        });
    }

    formatDate(timestamp){
        let date = new Date(parseInt(timestamp));
        let dateFormat;

        if(this.IsToday(timestamp)){
            dateFormat = 'HH:mm'
        }else{
            dateFormat = 'EEE HH:mm';
        }

        return this.datePipe.transform(date, dateFormat);
    }

    IsToday(date){
        let isToday: boolean = false;
        let today = new Date();
        let dateParam = new Date(parseInt(date));
    
        today.setHours(0, 0, 0, 0);
        dateParam.setHours(0, 0, 0, 0);
    
        return today.valueOf() === dateParam.valueOf();
    }

    calculateStepSize(min, max){
        let diff = max - min;
        let step = Math.ceil(diff / (this.yLines - 1));

        step = diff < 10 * this.yLines ? step : Math.ceil(step / 10) * 10;
        //adjust max y values
        this.maxY = min + (this.yLines - 1) * step;

        return step;
    }

    move(event) {
        event.stopPropagation();
    }

    ngOnDestroy(){
        this.barChart && this.barChart.destroy();
    }
}
