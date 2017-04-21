/**
 * Created by benyue.liu on 2017/4/21.
 */
import * as webtopUtility from './webtopUtility';
import DateTime from './DateTime';

export function setMetricChart(chartData,chartSet){
    const {chartType = 'line', valueType = 'deviation', isShowNullValue = false,lang} = chartSet || {};
    let xAxis = [], yAxis = [], utAxis = [], ltAxis = [], usAxis = [], lsAxis = [], urAxis = [], lrAxis = [];
    let maxValue = null,minValue = null;
    if(chartData){
        let {metrics,dimensions,cycles} = chartData;
        if (!metrics) {
            metrics = [];
        }
        if (!dimensions) {
            dimensions = [];
        }
        if (!cycles) {
            cycles = [];
        }

        var isFirstDimension = true;

        dimensions.forEach(dimension => {
            const {statistic,tolerances} = dimension;
            let tolerance =  {};
            if(tolerances){
                tolerances.forEach(item => {
                    tolerance[item.code] = item.value;
                });
                maxValue = tolerance.RejectUpper;
                minValue = tolerance.RejectLower;
                if(valueType == 'measured'){
                    maxValue = tolerance.RejectUpper + tolerance.Nominal;
                    minValue = tolerance.RejectLower + tolerance.Nominal;
                }
            }

            var metricsOfDimension = dimension.metrics;
            if (!metricsOfDimension && metrics) {
                metricsOfDimension = [];
                metrics.forEach(function (metric) {
                    if (metric.dimensionId == dimension.id) {
                        metricsOfDimension.push(metric);
                    }
                });
            }

            metricsOfDimension.forEach(function (metric) {
                var cycle = metric.cycle;
                if (!cycle) {
                    cycles.find(function (item) {
                        return item.id == metric.cycleId;
                    })
                }

                if (!cycle) {
                    return;
                }

                let isTrendSet = Boolean(tolerance.TrendUpper && tolerance.TrendLower),
                    isSpecSet = Boolean(tolerance.SpecUpper && tolerance.SpecLower),
                    isRejectSet = Boolean(tolerance.RejectUpper && tolerance.RejectLower);

                var barColor = webtopUtility.getRedColor(), value = metric.deviation;
                if (isTrendSet && !isSpecSet && !isRejectSet) {
                    if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                        barColor = webtopUtility.getGreenColor();
                    }
                }
                if (!isTrendSet && isSpecSet && !isRejectSet) {
                    if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                        barColor = webtopUtility.getGreenColor();
                    }
                }
                if (!isTrendSet && !isSpecSet && isRejectSet) {
                    if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                        barColor = webtopUtility.getGreenColor();
                    }
                    else {
                        barColor = webtopUtility.getFuchsiaColor();
                    }
                }
                if (isTrendSet && isSpecSet && !isRejectSet) {
                    if (tolerance.SpecLower < tolerance.TrendLower && tolerance.SpecUpper > tolerance.TrendUpper) {
                        if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                            barColor = webtopUtility.getGreenColor();
                        }
                        else if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                            barColor = webtopUtility.getYellowColor();
                        }
                    }
                    else {
                        if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                            barColor = webtopUtility.getGreenColor();
                        }
                        else if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                            barColor = webtopUtility.getYellowColor();
                        }
                    }
                }
                if (isTrendSet && !isSpecSet && isRejectSet) {
                    if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                        barColor = webtopUtility.getGreenColor();
                    }
                    else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                        barColor = webtopUtility.getRedColor();
                    }
                    else {
                        barColor = webtopUtility.getFuchsiaColor();
                    }
                }
                if (!isTrendSet && isSpecSet && isRejectSet) {
                    if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                        barColor = webtopUtility.getGreenColor();
                    }
                    else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                        barColor = webtopUtility.getRedColor();
                    }
                    else {
                        barColor = webtopUtility.getFuchsiaColor();
                    }
                }
                if (isTrendSet && isSpecSet && isRejectSet) {
                    if (tolerance.SpecLower < tolerance.TrendLower && tolerance.SpecUpper > tolerance.TrendUpper) {
                        if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                            barColor = webtopUtility.getGreenColor();
                        }
                        else if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                            barColor = webtopUtility.getYellowColor();
                        }
                        else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                            barColor = webtopUtility.getRedColor();
                        }
                        else {
                            barColor = webtopUtility.getFuchsiaColor();
                        }
                    }
                    else {
                        if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                            barColor = webtopUtility.getGreenColor();
                        }
                        else if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                            barColor = webtopUtility.getYellowColor();
                        }
                        else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                            barColor = webtopUtility.getRedColor();
                        }
                        else {
                            barColor = webtopUtility.getFuchsiaColor();
                        }
                    }
                }
                if (tolerance.flag == "Abandoned" || metric.flag == 4 || metric.flag == 8) {
                    barColor = webtopUtility.getGrayColor();
                }

                if (valueType == 'measured' && ((metric && metric.actual) || isShowNullValue)) {
                    let value = '';
                    if(metric.flag == 1 || metric.flag == 4 || metric.flag == 8){
                        value = metric.actual;
                        if(maxValue){
                            maxValue = maxValue > value ? maxValue : value;
                        }
                        if(minValue){
                            minValue = minValue < value ? minValue : value;
                        }
                    }
                    if (isFirstDimension) {
                        let date = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
                        xAxis.push(`${lang.sampleCode}:${cycle.code || ""}`+ " / " + `${lang.measuringTime}:${date}`);
                    }
                    yAxis.push({
                        value: value, itemStyle: {
                            normal: {
                                color: barColor,
                            }
                        },
                        metric: metric,
                    });
                    utAxis.push({value: tolerance.TrendUpper + tolerance.Nominal,itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
                    ltAxis.push({value: tolerance.TrendLower + tolerance.Nominal,itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
                    usAxis.push({value: tolerance.SpecUpper + tolerance.Nominal,itemStyle: {normal: {color: webtopUtility.getYellowColor()}}});
                    lsAxis.push({value: tolerance.SpecLower + tolerance.Nominal,itemStyle: {normal: {color: webtopUtility.getYellowColor()}}});
                    urAxis.push({value: tolerance.RejectUpper + tolerance.Nominal, itemStyle: {normal: {color: webtopUtility.getRedColor()}}});
                    lrAxis.push({value: tolerance.RejectLower + tolerance.Nominal, itemStyle: {normal: {color: webtopUtility.getRedColor()}}});
                }
                else if (valueType == 'deviation' && ((metric && metric.deviation) || isShowNullValue)) {
                    let deviation = '';
                    if(metric.flag == 1 || metric.flag == 4 || metric.flag == 8){
                        deviation = metric.deviation;
                    }
                    if(maxValue){
                        maxValue = maxValue > deviation ? maxValue : deviation;
                    }
                    if(minValue){
                        minValue = minValue < deviation ? minValue : deviation;
                    }
                    if (isFirstDimension) {
                        let date = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
                        xAxis.push(`${lang.sampleCode}:${cycle.code || ""}`+ " / " + `${lang.measuringTime}:${date}`);
                    }
                    yAxis.push({
                        value: deviation,
                        itemStyle: {
                            normal: {
                                color: barColor,
                            }
                        },
                        metric: metric,
                    });
                    utAxis.push({value: tolerance.TrendUpper, itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
                    ltAxis.push({value: tolerance.TrendLower, itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
                    usAxis.push({value: tolerance.SpecUpper, itemStyle: {normal: {color: webtopUtility.getYellowColor()}}});
                    lsAxis.push({value: tolerance.SpecLower, itemStyle: {normal: {color: webtopUtility.getYellowColor()}}});
                    urAxis.push({value: tolerance.RejectUpper, itemStyle: {normal: {color: webtopUtility.getRedColor()}}});
                    lrAxis.push({value: tolerance.RejectLower, itemStyle: {normal: {color: webtopUtility.getRedColor()}}});
                }
            });

            isFirstDimension = false;
        });
    }
    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: yAxis.length ? true : false
        },
        grid: {
            top: 5,
            left: '1%',
            right: 0,
            bottom: 0,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            show: false,
            data: xAxis
        },
        yAxis: {
            type: 'value',
            min: minValue ? Math.floor(minValue) : minValue,
            max: maxValue ? Math.ceil(maxValue) : maxValue
        },
        series: [
            {
                name: valueType == 'deviation' ? lang.deviation : lang.measured,
                type: chartType,
                data: yAxis,
                symbol: 'circle',
                showAllSymbol: true,
                symbolSize: 6,
                lineStyle: {normal: {color: webtopUtility.getGrayColor(),width: 1}}
            },
            {
                name: 'ut',
                type: 'line',
                data: utAxis,
                symbolSize: 0,
                lineStyle: {normal: {color: webtopUtility.getGreenColor(), width: 1}}
            },
            {
                name: 'lt',
                type: 'line',
                data: ltAxis,
                symbolSize: 0,
                lineStyle: {normal: {color: webtopUtility.getGreenColor(), width: 1}}
            },
            {
                name: 'us',
                type: 'line',
                data: usAxis,
                symbolSize: 0,
                lineStyle: {normal: {color: webtopUtility.getYellowColor(), width: 1}}
            },
            {
                name: 'ls',
                type: 'line',
                data: lsAxis,
                symbolSize: 0,
                lineStyle: {normal: {color: webtopUtility.getYellowColor(), width: 1}}
            },
            {
                name: 'ur',
                type: 'line',
                data: urAxis,
                symbolSize: 0,
                lineStyle: {normal: {color: webtopUtility.getRedColor(), width: 1}}
            },
            {
                name: 'lr',
                type: 'line',
                data: lrAxis,
                symbolSize: 0,
                lineStyle: {normal: {color: webtopUtility.getRedColor(), width: 1}}
            }
        ]
    };
    return option;
}

export function setHistogramChart(chartData,chartSet) {
    const {lang} = chartSet || {};
    let xAxis = [], yAxis = [];
    if (chartData) {
        chartData.forEach(value=> {
            xAxis.push(value.text);
            yAxis.push({value: value.value, itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
        });
    }

    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: yAxis.length ? true : false
        },
        legend: {
            data: [],
            orient: 'vertical',
            left: 'right',
            selectedMode: false,
        },
        grid: {
            top: '10px',
            left: '1%',
            right: '1%',
            bottom: '1%',
            containLabel: true
        },
        xAxis: [
            {
                type: 'category',
                data: xAxis,
                boundaryGap: ['5%', '5%'],
            }
        ],
        yAxis: [
            {
                type: 'value',
                boundaryGap: ['5%', '5%'],
                min: 0
            }
        ],
        series: [
            {
                name: lang.amount,
                type: 'bar',
                stack: 'report',
                data: yAxis,
            },
        ]
    };
    return option;
}

export function setControlChart(chartData,chartSet) {
    const {lang} = chartSet || {};
    let yTopAxis = [],topUpperLimit = [],topLowerLimit = [],topCenter = [],topSubGroupCode = [],topTitle = '',
        yBottomAxis = [],bottomCenter = [],bottomLowerLimit = [],bottomUpperLimit = [],bottomSubGroupCode = [],bottomTitle = '';
    let topSubGroups = [],bottomSubGroups = [];
    if(chartData && chartData.length){
        let tCenter = (chartData[0].lowerLimit + chartData[0].upperLimit)/2 ;
        topSubGroups = chartData[0].subGroups;
        topTitle = chartData[0].controlChartMode;
        topSubGroups.forEach(group => {
            let xName = lang.subGroupCode + ":" + group.name;
            topSubGroupCode.push(xName);
            topCenter.push(tCenter ? parseFloat(tCenter).toFixed(2) : tCenter);
            topLowerLimit.push(chartData[0].lowerLimit ? parseFloat(chartData[0].lowerLimit).toFixed(2) : chartData[0].lowerLimit);
            topUpperLimit.push(chartData[0].upperLimit ? parseFloat(chartData[0].upperLimit).toFixed(2) : chartData[0].upperLimit);
            let topColor = webtopUtility.getGreenColor();
            if(chartData[0].lowerLimit > group.value || chartData[0].upperLimit < group.value){
                topColor = webtopUtility.getRedColor();
            }
            yTopAxis.push({value:group.value ? parseFloat(group.value).toFixed(2) : group.value, itemStyle: {normal: {color: topColor}}});
        });

        bottomSubGroups = chartData[1].subGroups;
        bottomTitle = chartData[1].controlChartMode;
        let bCenter = (chartData[1].lowerLimit + chartData[1].upperLimit)/2 ;
        bottomSubGroups.forEach(group => {
            let xName = lang.subGroupCode + ":" + group.name;
            bottomSubGroupCode.push(xName);
            bottomCenter.push(bCenter ? parseFloat(bCenter).toFixed(2) : bCenter);
            bottomLowerLimit.push(chartData[1].lowerLimit ? parseFloat(chartData[1].lowerLimit).toFixed(2) : chartData[1].lowerLimit);
            bottomUpperLimit.push(chartData[1].upperLimit ? parseFloat(chartData[1].upperLimit).toFixed(2) : chartData[1].upperLimit);
            let bottomColor = webtopUtility.getGreenColor();
            if(chartData[1].lowerLimit > group.value || chartData[1].upperLimit < group.value){
                bottomColor = webtopUtility.getRedColor();
            }
            yBottomAxis.push({value:group.value ? parseFloat(group.value).toFixed(2) : group.value, itemStyle: {normal: {color: bottomColor}}});
        });
    }

    let limitStyle = {
        color: webtopUtility.getRedColor(),
        lineStyle:{type: 'dashed',width:1}
    };

    let topOption = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: yTopAxis.length ? true : false
        },
        grid: {
            top: '10px',
            left: '0.5%',
            right: 0,
            bottom: 5,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            show:false,
            data:topSubGroupCode
        },
        yAxis:{
            type: 'value'
        },
        series: [
            {
                name: lang.centreLine,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data:topCenter,
                itemStyle: {normal: {color: webtopUtility.getGreyishColor(),lineStyle:{width:1}}}
            },{
                name: lang.upperControlLimit,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data:topUpperLimit,
                itemStyle: {normal: limitStyle}
            },{
                name: lang.lowerControlLimit,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data:topLowerLimit,
                itemStyle: {normal: limitStyle}
            },{
                name: topTitle,
                type: 'line',
                symbol: 'circle',
                symbolSize: 6,
                showAllSymbol:true,
                data:yTopAxis,
                itemStyle: {normal: {color: webtopUtility.getGrayColor(),lineStyle:{width:1}}}
            }
        ]
    };

    let bottomOption = {
        animation: false,
        tooltip:{
            trigger: 'axis',
            show: yBottomAxis.length ? true : false
        },
        grid:{
            top: '10px',
            left: '0.5%',
            right: 0,
            bottom: 5,
            containLabel: true
        },
        xAxis:{
            type: 'category',
            show:false,
            data:bottomSubGroupCode
        },
        yAxis: {
            type: 'value'
        },
        series: [
            {
                name:  lang.centreLine,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data:bottomCenter,
                itemStyle: {normal: {color: webtopUtility.getGreyishColor(),lineStyle:{width:1}}}
            },{
                name: lang.upperControlLimit,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data:bottomUpperLimit,
                itemStyle: {normal: limitStyle}
            },{
                name:lang.lowerControlLimit,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data:bottomLowerLimit,
                itemStyle: {normal: limitStyle}
            },{
                name: bottomTitle,
                type: 'line',
                symbol: 'circle',
                symbolSize: 6,
                showAllSymbol:true,
                data: yBottomAxis,
                itemStyle: {normal: {color: webtopUtility.getGrayColor(),lineStyle:{width:1}}}
            }
        ]
    };
    return {topOption,bottomOption};
}