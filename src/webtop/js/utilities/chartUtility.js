/**
 * Created by benyue.liu on 2017/4/21.
 */
import * as webtopUtility from './webtopUtility';
import DateTime from './DateTime';

export function parseCycles(cycles) {
    const cycleObj = {};
    cycles && cycles.forEach(cycle => {
        let date = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
        cycleObj['cycle_'+cycle.id] = {
            startedAt: date,
            code: cycle.code
        }
    });
    return cycleObj;
}

export function setMetricChart(chartData,chartSet){
    const {chartType = 'line', valueType = 'deviation', isShowNullValue = false,lang} = chartSet || {};
    let xAxis = [], yAxis = [], utAxis = [], ltAxis = [], usAxis = [], lsAxis = [], urAxis = [], lrAxis = [];
    let maxValue = null,minValue = null;
    if(chartData){
        let {dimensions} = chartData;
        var isFirstDimension = true;
        dimensions && dimensions.forEach(dimension => {
            const {statistic,tolerances,metrics} = dimension;
            let tolerance =  {};
            if(tolerances){
                tolerances.forEach(item => {
                    tolerance[item.code] = item.value;
                });
                maxValue = tolerance.RejectUpper;
                minValue = tolerance.RejectLower;
            }
            const ut = valueType == 'deviation' ? tolerance.TrendUpper : tolerance.TrendUpper + tolerance.Nominal;
            const lt = valueType == 'deviation' ? tolerance.TrendLower : tolerance.TrendLower + tolerance.Nominal;
            const us = valueType == 'deviation' ? tolerance.SpecUpper : tolerance.SpecUpper + tolerance.Nominal;
            const ls = valueType == 'deviation' ? tolerance.SpecLower : tolerance.SpecLower + tolerance.Nominal;
            const ur = valueType == 'deviation' ? tolerance.RejectUpper : tolerance.RejectUpper + tolerance.Nominal;
            const lr = valueType == 'deviation' ? tolerance.RejectLower : tolerance.RejectLower + tolerance.Nominal;
            let baseLineValue = '';
            if((ut || ut === 0) && (lt || lt === 0)){
                baseLineValue = (ut + lt)/2;
            }else if((us || us === 0) && (ls || ls === 0)){
                baseLineValue = (us + ls)/2;
            }else if((ur || ur === 0) && (lr || lr === 0)){
                baseLineValue = (ur + lr)/2;
            }
            metrics && metrics.forEach(function (metric) {
                if (metric.dimensionId == dimension.id) {
                    let barColor = webtopUtility.getGreenColor(),
                        value = '';
                    if (tolerance.flag == "Abandoned" || metric.flag == 4 || metric.flag == 8) {
                        barColor = webtopUtility.getGrayColor();
                    }
                    if(metric.flag == 1 || metric.flag == 4 || metric.flag == 8){
                        if(valueType == 'measured'){
                            value = metric.actual;
                        }else if(valueType == 'deviation'){
                            value = metric.deviation;
                        }
                        if(value || value === 0 || isShowNullValue){
                            if(value || value === 0){
                                if(maxValue || maxValue === 0){
                                    maxValue = maxValue > value ? maxValue : value;
                                }
                                if(minValue || minValue === 0){
                                    minValue = minValue < value ? minValue : value;
                                }
                            }
                            if(tolerance.TrendLower <= value && value <= tolerance.TrendUpper){
                                barColor = webtopUtility.getGreenColor();
                            }else if(tolerance.SpecLower <= value && value <= tolerance.SpecUpper){
                                barColor = webtopUtility.getYellowColor();
                            }else if(tolerance.RejectLower <= value && value <= tolerance.RejectUpper){
                                barColor = webtopUtility.getRedColor();
                            }else{
                                barColor = webtopUtility.getFuchsiaColor();
                            }
                            if (isFirstDimension) {
                                const date = metric.time ? DateTime.parse(metric.time).toString() : '';
                                const code = metric.code || metric.name || '';
                                xAxis.push(`${lang.sampleCode}:${code || ""}`+ " / " + `${lang.measuringTime}:${date}`);
                            }
                            yAxis.push({value: value,itemStyle: {normal: {color: barColor}}});
                            utAxis.push({value: ut,itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
                            ltAxis.push({value: lt,itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
                            usAxis.push({value: us,itemStyle: {normal: {color: webtopUtility.getYellowColor()}}});
                            lsAxis.push({value: ls,itemStyle: {normal: {color: webtopUtility.getYellowColor()}}});
                            urAxis.push({value: ur, itemStyle: {normal: {color: webtopUtility.getRedColor()}}});
                            lrAxis.push({value: lr, itemStyle: {normal: {color: webtopUtility.getRedColor()}}});
                        }
                    }
                }
            });
            isFirstDimension = false;
            maxValue = (maxValue + 0.1).toFixed(2);
            minValue = (minValue - 0.1).toFixed(2);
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
            min: minValue,
            max: maxValue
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