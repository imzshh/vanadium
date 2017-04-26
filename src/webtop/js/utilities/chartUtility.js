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

/*--------------------------------------------- Tendency chart setting start ---------------------------------------------*/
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
                    if(metric.flag == 1 || metric.flag == 4 || metric.flag == 8){
                        let barColor = webtopUtility.getGreenColor(),
                            value = '';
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
/*--------------------------------------------- Tendency chart setting end ---------------------------------------------*/

/*--------------------------------------------- Histogram chart setting start ---------------------------------------------*/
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
/*--------------------------------------------- Histogram chart setting end ---------------------------------------------*/

/*--------------------------------------------- Control chart setting start ---------------------------------------------*/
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
/*--------------------------------------------- Control chart setting end ---------------------------------------------*/

/*--------------------------------------------- Cii chart setting start ---------------------------------------------*/
export function setCIIChart(chartData,chartSet) {
    const {targetLineValue,lang} =chartSet || {};
    let xAxis = [], yAxis = [], targetLineYAxis = [];
    if (chartData) {
        chartData.forEach(ciiStatistic=> {
            let date = ciiStatistic.beginTime ? DateTime.parse(ciiStatistic.beginTime).toString() : '';
            xAxis.push(date);
            let ciiValue =  '';
            if (ciiStatistic.value) {
                ciiValue = ciiStatistic.value.toFixed(2);
            }
            let colorVal = webtopUtility.getGreenColor();
            if(ciiValue>targetLineValue){
                colorVal = webtopUtility.getRedColor();
            }
            yAxis.push({value: ciiValue, itemStyle: {normal: {color: colorVal}}});
            targetLineYAxis.push(targetLineValue);
        });
    }

    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis'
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
            data: xAxis,
            boundaryGap: ['5%', '5%'],
        },
        yAxis: {
            type: 'value',
            boundaryGap: ['5%', '5%'],
        },
        series: [
            {
                name: "CII",
                type: 'line',
                symbol: 'circle',
                symbolSize: 6,
                showAllSymbol:true,
                itemStyle: {normal: {color: webtopUtility.getGrayColor(),lineStyle:{width:1}}},
                data: yAxis,
            },
            {
                name: lang.targetLine,
                type: 'line',
                symbol: 'none',
                itemStyle: {normal: {color: webtopUtility.getRedColor(),lineStyle:{width:1}}},
                data: targetLineYAxis,
            },
        ]
    };
    return option;
}
/*--------------------------------------------- Cii chart setting end ---------------------------------------------*/

/*--------------------------------------------- CP/CPK/PP/PPK/SixSigma chart setting start ---------------------------------------------*/
export function setRangeStatisticsChart(chartData,subChartData,chartSet){
    const {showFormatter,timeType,threshold,reportStatType,lang} = chartSet || {};
    const {spec,reject} = threshold || {};
    const {periodType,reportDurationType} = timeType || {};
    const showType = periodType == 16 ? reportDurationType : periodType;
    let legend = [],series = [],xAxis = [],yMinValue = null,yMaxValue = null,bottomMargin = '50px';
    if(chartData){
        chartData.forEach((menu,index) => {
            legend.push(menu.name);
            let statistics = menu.statistics;
            let yAxis = [];
            statistics.forEach((item,i) => {
                let dateTime = item.beginTime ? DateTime.parse(item.beginTime).toString() : "";
                let xData = dateTime.substring(0,10);
                if(showType == 8){
                    bottomMargin = '100px';
                    xData = dateTime.substring(0,7);
                }else if(showType == 1){
                    bottomMargin = '100px';
                    xData = dateTime;
                }else if(showType == 4){
                    xData = 'WK'+ getWeekNumber(dateTime);
                }

                if(index == 0){
                    xAxis.push(xData);
                }
                yAxis.push(item.value);
            });
            if(subChartData){
                subChartData.forEach((subMenu,subIndex) => {
                    if(index == subIndex){
                        let subItems = subMenu.statistics;
                        subItems.forEach(subItem => {
                            let subDateTime = subItem.beginTime ? DateTime.parse(subItem.beginTime).toString() : "";
                            let xSubData = subDateTime.substring(0,10);
                            if(showType == 2 || showType == 'daily'){
                                xSubData = subDateTime;
                                bottomMargin = '100px';
                            }else if(showType == 4 || showType == 'weekly'){
                                let dateArray = (subDateTime.substring(0,10)).split('-');
                                let day = new Date(parseInt(dateArray[0]),parseInt(dateArray[1])-1,parseInt(dateArray[2])).getDay();
                                let week = lang.week;
                                xSubData = 'WK' + getWeekNumber(subDateTime) + '/' + week[day];
                            }
                            if(subIndex == 0){
                                xAxis.push(xSubData);
                            }
                            yAxis.push(subItem.value);
                        });
                    }
                });
            }
            let colorBar = webtopUtility.getGreenColor();
            const reportName = reportStatType && reportStatType != '6σ' ? reportStatType.toLocaleUpperCase() : reportStatType;
            if(menu.name == `${reportName}≥${reject}`){
                colorBar = webtopUtility.getRedColor();
            }else if(menu.name == `${reject}>${reportName}≥${spec}`){
                colorBar = webtopUtility.getYellowColor();
            }
            series.push({
                name: menu.name,
                type: 'bar',
                stack: 'abc',
                data: yAxis,
                itemStyle: {
                    normal: {
                        color: colorBar
                    }
                }
            });
        });

        if(showFormatter == "percentage"){
            series = getPercentData(series);
            yMinValue = 0;
            yMaxValue = 100;
        }
    }
    let option = {
        animation: false,
        tooltip: {
            trigger: 'axis'
        },
        legend: {
            orient: 'horizontal',
            selectedMode: false,
            x: "center",
            show: legend && legend.length ? true : false,
            data: legend
        },
        grid: {
            top: legend && legend.length ? 30 : 5,
            left: '1%',
            right: 0,
            bottom: chartData ? bottomMargin : 3,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            axisLabel:{
                rotate: 65,
                interval: 0,
                textStyle: {
                    fontSize: 6
                }
            },
            data:xAxis
        },
        yAxis: {
            type: 'value',
            scale: true,
            min: yMinValue,
            max: yMaxValue
        },
        series: series
    };
    return option;
}
/*--------------------------------------------- CP/CPK/PP/PPK/SixSigma chart setting end ---------------------------------------------*/

/*--------------------------------------------- Pareto chart setting start ---------------------------------------------*/
function getBaseLineValue(baseLineSet,statType) {
    var baseLineNames = {
        Average: 'avgLine',
        Range: 'rangeLine',
        Sigma: 'sigmaLine',
        SixSigma: 'sixSigmaLine',
        CP: 'cpLine',
        CPK: 'cpkLine',
        PP: 'ppLine',
        PPK: 'ppkLine',
        SPEC: 'specLine',
    };
    return baseLineSet[baseLineNames[statType]];
}

export function setParetoChart(chartData,chartSet) {
    const {baseLineSet,displayLine,lang} = chartSet || {};
    const {statType} = baseLineSet || {};
    let xAxis = [], yAxis = [], yLowBaseLineValue = [], yUpBaseLineValue = [], yMinValue = null;
    if (chartData) {
        let dataPointList = chartData;
        let baseLineValue = getBaseLineValue(baseLineSet,statType);
        let totalCount = dataPointList.length, index = 0;
        let splitIndex = Math.ceil(totalCount * displayLine / 100);
        dataPointList.forEach(data=> {
            let value = parseFloat(data.value).toFixed(2);
            yLowBaseLineValue.push(-baseLineValue);
            yUpBaseLineValue.push(baseLineValue);
            xAxis.push(data.key);
            if (splitIndex == index) {
                yAxis.push({value: value, itemStyle: {normal: {color: webtopUtility.getBlackColor()}}});
            } else {
                if (statType == "Average") {
                    if (Math.abs(value) <= baseLineValue) {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
                    } else {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtopUtility.getRedColor()}}});
                    }
                } else if (statType == "Range" || statType == "Sigma" || statType == "SixSigma") {
                    yMinValue = 0;
                    // 极差值、标准差的值越小越好
                    if (value <= baseLineValue) {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
                    }
                    else {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtopUtility.getRedColor()}}});
                    }
                } else if (statType == "CP" || statType == "CPK" || statType == "SPEC" || statType == "PP" || statType == "PPK") {
                    yMinValue = 0;
                    if(statType == "CPK" || statType == "PPK"){
                        yMinValue = null;
                    }
                    // CP、CPK的值越大越好
                    if (value >= baseLineValue) {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtopUtility.getGreenColor()}}});
                    }
                    else {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtopUtility.getRedColor()}}});
                    }
                }
            }
            index++;
        });
    }

    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis'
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
            data: xAxis,
            show: false
        },
        yAxis: {
            type: 'value',
            min:yMinValue,
        },
        series: [
            {
                name: statType,
                type: 'bar',
                stack: 'report',
                data: yAxis,
            },
            {
                name: "upBaseline",
                type: 'line',
                symbol: 'none',
                itemStyle: {normal: {color: webtopUtility.getRedColor(),lineStyle:{width:1}}},
                stack: 'upBaseline',
                data: yUpBaseLineValue,
            },
            {
                name: "lowBaseline",
                type: 'line',
                symbol: 'none',
                itemStyle: {normal: {color: webtopUtility.getRedColor(),lineStyle:{width:1}}},
                stack: 'lowBaseline',
                data: yLowBaseLineValue,
            }
        ]
    };
    return option;
}
/*--------------------------------------------- Pareto chart setting end ---------------------------------------------*/

/*--------------------------------------------- Percent setting start ---------------------------------------------*/
export function getPercentData(data){
    if(!data || !data.length){
        return;
    }
    let yAxisOne = data[0].data;
    let yAxisTwo = data[1].data;
    let yAxisThree = data[2].data;
    let one = [];
    let two = [];
    let three = [];
    yAxisOne.forEach((oneItem,oneIndex) => {
        yAxisTwo.forEach((twoItem,twoIndex) => {
            yAxisThree.forEach((threeItem,threeIndex) => {
                if(oneIndex == twoIndex && oneIndex == threeIndex && threeIndex == twoIndex){
                    let total = oneItem + twoItem + threeItem;
                    if(total){
                        one.push(((oneItem/total) * 100).toFixed(2));
                        two.push(((twoItem/total) * 100).toFixed(2));
                        three.push(((threeItem/total) * 100).toFixed(2));
                    }else{
                        one.push(0.00);
                        two.push(0.00);
                        three.push(0.00);
                    }
                }
            });
        });
    });
    data[0].data = one;
    data[1].data = two;
    data[2].data = three;
    return data;
}
/*--------------------------------------------- Percent setting end ---------------------------------------------*/

/*--------------------------------------------- WeekNumber setting start ---------------------------------------------*/
export function getWeekNumber(date){
    if(!date){
        return;
    }
    date = date.substring(0,10);
    let dateArray = date.split('-');
    let year = parseInt(dateArray[0]);
    let month = parseInt(dateArray[1]);
    let days = parseInt(dateArray[2]);
    let isLeapYear = (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);
    let yearFirstDay = new Date(year, 0, 1).getDay() || 7;
    let monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if(isLeapYear){
        monthDays[1] = 29;
    }

    monthDays.forEach((day,index) => {
        if(index >= month - 1){
            return;
        }
        days += day;
    });
    let week = null;
    if (yearFirstDay + days > 365 || yearFirstDay == 1) {
        week = 1;
    } else {
        days -= (7 - yearFirstDay + 1);
        week = Math.ceil(days / 7) + 1;
    }
    return week;
}
/*--------------------------------------------- WeekNumber setting end ---------------------------------------------*/