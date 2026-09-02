/**
 * Created by benyue.liu on 2017/4/21.
 */
import * as jsonUtility from './jsonUtility';
import * as objectUtility from './objectUtility';
import * as typeUtility from './typeUtility';
import * as webtopUtility from './webtopUtility';
import DateTime from './DateTime';

export function parseCycles(cycles) {
    const cycleObj = {};
    cycles &&
        cycles.forEach((cycle) => {
            let date = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
            cycleObj['cycle_' + cycle.id] = {
                startedAt: date,
                code: cycle.code,
            };
        });
    return cycleObj;
}

/*--------------------------------------------- Tendency chart setting start ---------------------------------------------*/
export function isTrendToleranceSet(tolerance) {
    const { TrendUpper, TrendLower } = tolerance || {};
    return TrendUpper != null && TrendLower != null;
}

export function isSpecToleranceSet(tolerance) {
    const { SpecUpper, SpecLower } = tolerance || {};
    return SpecUpper != null && SpecLower != null;
}

function isRejectToleranceSet(tolerance) {
    const { RejectUpper, RejectLower } = tolerance || {};
    return RejectUpper != null && RejectLower != null;
}

function getDisplayColorViaTrend(tolerance, value) {
    const { TrendLower, TrendUpper } = tolerance || {};
    if (TrendLower <= value && value <= TrendUpper) {
        return webtopUtility.getGreenColor();
    } else {
        return webtopUtility.getRedColor();
    }
}

function getDisplayColorViaSpec(tolerance, value) {
    const { SpecUpper, SpecLower } = tolerance || {};
    if (SpecLower <= value && value <= SpecUpper) {
        return webtopUtility.getGreenColor();
    } else {
        return webtopUtility.getRedColor();
    }
}

function getDisplayColorViaReject(tolerance, value) {
    const { RejectUpper, RejectLower } = tolerance || {};
    if (RejectLower <= value && value <= RejectUpper) {
        return webtopUtility.getGreenColor();
    } else {
        return webtopUtility.getFuchsiaColor();
    }
}

function getDisplayColorViaTrendAndSpec(tolerance, value) {
    const { SpecUpper, SpecLower, TrendLower, TrendUpper } = tolerance || {};
    if (SpecLower < TrendLower && SpecUpper > TrendUpper) {
        if (TrendLower <= value && value <= TrendUpper) {
            return webtopUtility.getGreenColor();
        } else if (SpecLower <= value && value <= SpecUpper) {
            return webtopUtility.getYellowColor();
        } else {
            return webtopUtility.getRedColor();
        }
    } else {
        if (SpecLower <= value && value <= SpecUpper) {
            return webtopUtility.getGreenColor();
        } else if (TrendLower <= value && value <= TrendUpper) {
            return webtopUtility.getYellowColor();
        } else {
            return webtopUtility.getRedColor();
        }
    }
}

function getDisplayColorViaSpecAndReject(tolerance, value) {
    const { RejectUpper, RejectLower, SpecUpper, SpecLower } = tolerance || {};
    if (SpecLower <= value && value <= SpecUpper) {
        return webtopUtility.getGreenColor();
    } else if (RejectLower <= value && value <= RejectUpper) {
        return webtopUtility.getRedColor();
    } else {
        return webtopUtility.getFuchsiaColor();
    }
}

function getDisplayColorViaTrendAndReject(tolerance, value) {
    const { RejectUpper, RejectLower, TrendLower, TrendUpper } = tolerance || {};
    if (TrendLower <= value && value <= TrendUpper) {
        return webtopUtility.getGreenColor();
    } else if (RejectLower <= value && value <= RejectUpper) {
        return webtopUtility.getRedColor();
    } else {
        return webtopUtility.getFuchsiaColor();
    }
}

function getDisplayColorViaTrendAndSpecAndReject(tolerance, value) {
    const { RejectUpper, RejectLower, SpecUpper, SpecLower, TrendLower, TrendUpper } = tolerance || {};
    if (SpecLower < TrendLower && SpecUpper > TrendUpper) {
        if (TrendLower <= value && value <= TrendUpper) {
            return webtopUtility.getGreenColor();
        } else if (SpecLower <= value && value <= SpecUpper) {
            return webtopUtility.getYellowColor();
        } else if (RejectLower <= value && value <= RejectUpper) {
            return webtopUtility.getRedColor();
        } else {
            return webtopUtility.getFuchsiaColor();
        }
    } else {
        if (SpecLower <= value && value <= SpecUpper) {
            return webtopUtility.getGreenColor();
        } else if (TrendLower <= value && value <= TrendUpper) {
            return webtopUtility.getYellowColor();
        } else if (RejectLower <= value && value <= RejectUpper) {
            return webtopUtility.getRedColor();
        } else {
            return webtopUtility.getFuchsiaColor();
        }
    }
}

export function getMeasuredValueDisplayColor(tolerance, value) {
    if (value == null) {
        return webtopUtility.getGrayColor();
    }
    var isTrendSet = isTrendToleranceSet(tolerance);
    var isSpecSet = isSpecToleranceSet(tolerance);
    var isRejectSet = isRejectToleranceSet(tolerance);
    if (isTrendSet && !isSpecSet && !isRejectSet) {
        return getDisplayColorViaTrend(tolerance, value);
    }
    if (!isTrendSet && isSpecSet && !isRejectSet) {
        return getDisplayColorViaSpec(tolerance, value);
    }
    if (!isTrendSet && !isSpecSet && isRejectSet) {
        return getDisplayColorViaReject(tolerance, value);
    }
    if (isTrendSet && isSpecSet && !isRejectSet) {
        return getDisplayColorViaTrendAndSpec(tolerance, value);
    }
    if (isTrendSet && !isSpecSet && isRejectSet) {
        return getDisplayColorViaTrendAndReject(tolerance, value);
    }
    if (!isTrendSet && isSpecSet && isRejectSet) {
        return getDisplayColorViaSpecAndReject(tolerance, value);
    }
    if (isTrendSet && isSpecSet && isRejectSet) {
        return getDisplayColorViaTrendAndSpecAndReject(tolerance, value);
    }
    return webtopUtility.getGrayColor();
}

export function getMeasuredValueMaxOrMin(tolerance, valueType) {
    const isTrendSet = isTrendToleranceSet(tolerance);
    const isSpecSet = isSpecToleranceSet(tolerance);
    const isRejectSet = isRejectToleranceSet(tolerance);
    let maxValue = null;
    let minValue = null;
    if (isTrendSet) {
        maxValue = tolerance.TrendUpper;
        minValue = tolerance.TrendLower;
        if (valueType == 'measured') {
            maxValue = tolerance.TrendUpper + tolerance.Nominal;
            minValue = tolerance.TrendLower + tolerance.Nominal;
        }
    }
    if (isSpecSet) {
        maxValue = tolerance.SpecUpper;
        minValue = tolerance.SpecLower;
        if (valueType == 'measured') {
            maxValue = tolerance.SpecUpper + tolerance.Nominal;
            minValue = tolerance.SpecLower + tolerance.Nominal;
        }
    }
    if (isRejectSet) {
        maxValue = tolerance.RejectUpper;
        minValue = tolerance.RejectLower;
        if (valueType == 'measured') {
            maxValue = tolerance.RejectUpper + tolerance.Nominal;
            minValue = tolerance.RejectLower + tolerance.Nominal;
        }
    }
    return { maxValue, minValue };
}

function parseDimensionActivities(activities, metrics, cycleJson) {
    let metricsCode = [];
    metrics &&
        metrics.forEach((item) => {
            let cycle = item.cycle;
            if (cycleJson) {
                cycle = item.cycleId && cycleJson[item.cycleId];
            }
            const cycleCode = cycle && cycle.code;
            metricsCode.push(cycleCode);
        });
    let activityList = null;
    if (activities) {
        activityList = [];
        activities.forEach((activity) => {
            if (typeUtility.isString(activity.detail)) {
                activity.detail = jsonUtility.parse(activity.detail);
                const { nextCycleCode } = activity.detail || {};
                if (metricsCode.indexOf(nextCycleCode) > -1) {
                    activity.isExistEqualCycleCode = true;
                }
            }
            activityList.push(Object.assign({}, activity, { isUsed: false }));
        });
    }
    return activityList;
}

function parseCyclesDataToJson(cycles) {
    let cycleJson = null;
    if (cycles) {
        cycleJson = {};
        cycles.forEach((cycle) => {
            cycleJson['cycle_' + cycle.id] = cycle;
        });
    }
    return cycleJson;
}

export function setMetricChart(chartData, chartSet, activities) {
    const { chartType = 'line', valueType = 'deviation', isShowActivities, isShowNullValue = false, lang, isShowTooltip } = chartSet || {};
    let xAxis = [],
        yAxis = [],
        utAxis = [],
        ltAxis = [],
        usAxis = [],
        lsAxis = [],
        urAxis = [],
        lrAxis = [];
    let maxValue = null,
        minValue = null;
    let activitiesYAxis = [];
    let activityList = null;
    if (chartData) {
        let { dimensions, cycles } = chartData;
        const cycleJson = parseCyclesDataToJson(cycles);
        dimensions &&
            dimensions.forEach((dimension, dimensionIndex) => {
                let { statistic, tolerances, metrics } = dimension;
                if (!metrics) {
                    metrics = chartData.metrics;
                }
                let tolerance = {};
                if (tolerances) {
                    tolerances.forEach((item) => {
                        tolerance[item.code] = item.value;
                    });
                    const toleranceValue = getMeasuredValueMaxOrMin(tolerance, valueType);
                    maxValue = toleranceValue.maxValue;
                    minValue = toleranceValue.minValue;
                }
                let ut = valueType == 'deviation' ? tolerance.TrendUpper : tolerance.TrendUpper + tolerance.Nominal;
                ut = ut && objectUtility.toFixed(ut, 2) * 1;
                let lt = valueType == 'deviation' ? tolerance.TrendLower : tolerance.TrendLower + tolerance.Nominal;
                lt = lt && objectUtility.toFixed(lt, 2) * 1;
                let us = valueType == 'deviation' ? tolerance.SpecUpper : tolerance.SpecUpper + tolerance.Nominal;
                us = us && objectUtility.toFixed(us, 2) * 1;
                let ls = valueType == 'deviation' ? tolerance.SpecLower : tolerance.SpecLower + tolerance.Nominal;
                ls = ls && objectUtility.toFixed(ls, 2) * 1;
                let ur = valueType == 'deviation' ? tolerance.RejectUpper : tolerance.RejectUpper + tolerance.Nominal;
                ur = ur && objectUtility.toFixed(ur, 2) * 1;
                let lr = valueType == 'deviation' ? tolerance.RejectLower : tolerance.RejectLower + tolerance.Nominal;
                lr = lr && objectUtility.toFixed(lr, 2) * 1;
                if (isShowActivities) {
                    activityList = parseDimensionActivities(activities, metrics, cycleJson);
                }
                metrics &&
                    metrics.forEach(function (metric) {
                        if (metric.dimensionId != dimension.id) {
                            return;
                        }
                        let cycle = metric.cycle;
                        if (cycleJson && metric.cycleId) {
                            cycle = cycleJson['cycle_' + metric.cycleId];
                        }
                        if (metric.flag == 1 || metric.flag == 4 || metric.flag == 8) {
                            let barColor = webtopUtility.getGreenColor(),
                                value = '';
                            if (valueType == 'measured') {
                                value = metric.actual;
                            } else if (valueType == 'deviation') {
                                value = metric.deviation;
                            }
                            if (value != null || isShowNullValue) {
                                if (value != null) {
                                    if (maxValue != null) {
                                        maxValue = maxValue > value ? maxValue : value;
                                    } else {
                                        maxValue = value;
                                    }
                                    if (minValue != null) {
                                        minValue = minValue < value ? minValue : value;
                                    } else {
                                        minValue = value;
                                    }
                                }
                                barColor = getMeasuredValueDisplayColor(tolerance, metric.deviation);
                                if (metric.flag == 4 || metric.flag == 8) {
                                    barColor = webtopUtility.getGrayColor();
                                }
                                if (dimensionIndex === 0) {
                                    const date = metric.time ? DateTime.parse(metric.time).toString() : '';
                                    const { code } = cycle || {};
                                    if (isShowActivities && activityList) {
                                        const metricDate = new Date(metric.time);
                                        activityList.forEach((activity) => {
                                            const { isExistEqualCycleCode } = activity;
                                            const { nextCycleCode } = activity.detail || {};
                                            const activityTime = activity.occurredAt ? DateTime.parse(activity.occurredAt).toString() : '';
                                            if (isExistEqualCycleCode && nextCycleCode == code && !activity.isUsed) {
                                                activity.isUsed = true;
                                                xAxis.push(`${activity.title}` + ' / ' + `${lang.activityTime}:${activityTime}`);
                                                activitiesYAxis.push(0);
                                                yAxis.push({ value: '' });
                                                ut != null && utAxis.push({ value: ut, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                                lt != null && ltAxis.push({ value: lt, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                                us != null && usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                                ls != null && lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                                ur != null && urAxis.push({ value: ur, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                                lr != null && lrAxis.push({ value: lr, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                            }
                                        });
                                        activityList.forEach((activity) => {
                                            const { occurredAt, title, isExistEqualCycleCode } = activity;
                                            const activityDate = new Date(occurredAt);
                                            const activityTime = occurredAt ? DateTime.parse(occurredAt).toString() : '';
                                            if (activityDate <= metricDate && !activity.isUsed && !isExistEqualCycleCode) {
                                                activity.isUsed = true;
                                                xAxis.push(`${title}` + ' / ' + `${lang.activityTime}:${activityTime}`);
                                                activitiesYAxis.push(0);
                                                yAxis.push({ value: '' });
                                                ut != null && utAxis.push({ value: ut, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                                lt != null && ltAxis.push({ value: lt, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                                us != null && usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                                ls != null && lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                                ur != null && urAxis.push({ value: ur, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                                lr != null && lrAxis.push({ value: lr, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                            }
                                        });
                                    }
                                    xAxis.push(`${lang.sampleCode}:${code || ''}` + ' / ' + `${lang.measuringTime}:${date}`);
                                }
                                if (isShowActivities) {
                                    activitiesYAxis.push('');
                                }
                                yAxis.push({ value: value, itemStyle: { normal: { color: barColor } } });
                                ut != null && utAxis.push({ value: ut, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                lt != null && ltAxis.push({ value: lt, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                us != null && usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                ls != null && lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                ur != null && urAxis.push({ value: ur, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                lr != null && lrAxis.push({ value: lr, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                            }
                        } else {
                            if (isShowNullValue) {
                                if (dimensionIndex === 0) {
                                    const date = metric.time ? DateTime.parse(metric.time).toString() : '';
                                    const { code } = cycle || {};
                                    if (isShowActivities && activityList) {
                                        const metricDate = new Date(metric.time);
                                        activityList.forEach((activity) => {
                                            const { isExistEqualCycleCode } = activity;
                                            const { nextCycleCode } = activity.detail || {};
                                            const activityTime = activity.occurredAt ? DateTime.parse(activity.occurredAt).toString() : '';
                                            if (isExistEqualCycleCode && nextCycleCode == code && !activity.isUsed) {
                                                activity.isUsed = true;
                                                xAxis.push(`${activity.title}` + ' / ' + `${lang.activityTime}:${activityTime}`);
                                                activitiesYAxis.push(0);
                                                yAxis.push({ value: '' });
                                                ut != null && utAxis.push({ value: ut, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                                lt != null && ltAxis.push({ value: lt, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                                us != null && usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                                ls != null && lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                                ur != null && urAxis.push({ value: ur, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                                lr != null && lrAxis.push({ value: lr, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                            }
                                        });
                                        activityList.forEach((activity) => {
                                            const { occurredAt, title, isExistEqualCycleCode } = activity;
                                            const activityDate = new Date(occurredAt);
                                            const activityTime = occurredAt ? DateTime.parse(occurredAt).toString() : '';
                                            if (activityDate <= metricDate && !activity.isUsed && !isExistEqualCycleCode) {
                                                activity.isUsed = true;
                                                xAxis.push(`${title}` + ' / ' + `${lang.activityTime}:${activityTime}`);
                                                activitiesYAxis.push(0);
                                                yAxis.push({ value: '' });
                                                ut != null && utAxis.push({ value: ut, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                                lt != null && ltAxis.push({ value: lt, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                                us != null && usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                                ls != null && lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                                ur != null && urAxis.push({ value: ur, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                                lr != null && lrAxis.push({ value: lr, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                            }
                                        });
                                    }
                                    xAxis.push(`${lang.sampleCode}:${code || ''}` + ' / ' + `${lang.measuringTime}:${date}`);
                                }
                                if (isShowActivities) {
                                    activitiesYAxis.push('');
                                }
                                yAxis.push({ value: '' });
                                ut != null && utAxis.push({ value: ut, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                lt != null && ltAxis.push({ value: lt, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                                us != null && usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                ls != null && lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                                ur != null && urAxis.push({ value: ur, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                lr != null && lrAxis.push({ value: lr, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                            }
                        }
                    });
                maxValue = maxValue != null ? objectUtility.toFixed(maxValue + 0.1, 2) : 0.1;
                minValue = minValue != null ? objectUtility.toFixed(minValue - 0.1, 2) : -0.1;
                if (isShowActivities && activityList) {
                    activityList.forEach((activity) => {
                        const { occurredAt, title } = activity;
                        const activityTime = occurredAt ? DateTime.parse(occurredAt).toString() : '';
                        if (!activity.isUsed) {
                            activity.isUsed = true;
                            xAxis.push(`${title}` + ' / ' + `${lang.activityTime}:${activityTime}`);
                            activitiesYAxis.push(0);
                            yAxis.push({ value: '' });
                            ut != null && utAxis.push({ value: ut, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                            lt != null && ltAxis.push({ value: lt, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                            us != null && usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                            ls != null && lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                            ur != null && urAxis.push({ value: ur, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                            lr != null && lrAxis.push({ value: lr, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                        }
                    });
                }
            });
    }
    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: isShowTooltip !== false,
        },
        grid: {
            top: 8,
            left: 40,
            right: 0,
            bottom: 8,
            containLabel: false,
        },
        xAxis: {
            type: 'category',
            show: false,
            data: xAxis,
        },
        yAxis: {
            type: 'value',
            min: minValue != null ? minValue : -1,
            max: maxValue != null ? maxValue : 1,
        },
        series: [
            {
                name: valueType == 'deviation' ? lang.deviation : lang.measured,
                type: chartType,
                data: yAxis,
                symbol: 'circle',
                showAllSymbol: true,
                symbolSize: 6,
                lineStyle: { normal: { color: webtopUtility.getGrayColor(), width: 1 } },
            },
            {
                name: 'ut',
                type: 'line',
                data: utAxis,
                symbolSize: 0,
                lineStyle: { normal: { color: webtopUtility.getGreenColor(), width: 1 } },
            },
            {
                name: 'lt',
                type: 'line',
                data: ltAxis,
                symbolSize: 0,
                lineStyle: { normal: { color: webtopUtility.getGreenColor(), width: 1 } },
            },
            {
                name: 'us',
                type: 'line',
                data: usAxis,
                symbolSize: 0,
                lineStyle: { normal: { color: webtopUtility.getYellowColor(), width: 1 } },
            },
            {
                name: 'ls',
                type: 'line',
                data: lsAxis,
                symbolSize: 0,
                lineStyle: { normal: { color: webtopUtility.getYellowColor(), width: 1 } },
            },
            {
                name: 'ur',
                type: 'line',
                data: urAxis,
                symbolSize: 0,
                lineStyle: { normal: { color: webtopUtility.getRedColor(), width: 1 } },
            },
            {
                name: 'lr',
                type: 'line',
                data: lrAxis,
                symbolSize: 0,
                lineStyle: { normal: { color: webtopUtility.getRedColor(), width: 1 } },
            },
        ],
    };
    if (isShowActivities) {
        option.series.push({
            type: 'line',
            symbol: 'circle',
            stack: 'activity',
            symbolSize: 10,
            showAllSymbol: true,
            tooltip: {
                show: true,
                trigger: 'item',
                formatter: null,
            },
            data: activitiesYAxis,
            itemStyle: { normal: { color: webtopUtility.getRedColor() } },
            lineStyle: { normal: { width: 0 } },
        });
    }
    return option;
}
/*--------------------------------------------- Tendency chart setting end ---------------------------------------------*/

/*--------------------------------------------- Dimension chart setting start ---------------------------------------------*/
export function setDimensionChart(chartData, chartSet) {
    const { chartType = 'line', valueType = 'deviation', isShowNullValue = false, isShowXLabel, lang, noTitle, isShowTooltip, state } = chartSet || {};
    let xAxis = [],
        yAxis = [],
        usAxis = [],
        lsAxis = [];
    let maxValue = null,
        minValue = null;
    let specUpper = '';
    let specLower = '';
    if (chartData) {
        let { dimensions } = chartData;
        dimensions &&
            dimensions.forEach((dimension, dimensionIndex) => {
                const { tolerances, metrics } = dimension;
                let tolerance = {};
                if (tolerances) {
                    tolerances.forEach((item) => {
                        tolerance[item.code] = item.value;
                    });
                    maxValue = tolerance.SpecUpper;
                    minValue = tolerance.SpecLower;
                    if (valueType == 'measured') {
                        maxValue = tolerance.SpecUpper + tolerance.Nominal;
                        minValue = tolerance.SpecLower + tolerance.Nominal;
                    }
                    specUpper = tolerance.SpecUpper && tolerance.SpecUpper > 0 ? '+' + tolerance.SpecUpper : tolerance.SpecUpper;
                    specLower = tolerance.SpecLower && tolerance.SpecLower > 0 ? '+' + tolerance.SpecLower : tolerance.SpecLower;
                }
                const us = valueType == 'deviation' ? tolerance.SpecUpper : tolerance.SpecUpper + tolerance.Nominal;
                const ls = valueType == 'deviation' ? tolerance.SpecLower : tolerance.SpecLower + tolerance.Nominal;
                metrics &&
                    metrics.forEach(function (metric) {
                        if (metric.dimensionId == dimension.id) {
                            if (metric.flag == 1 || metric.flag == 4 || metric.flag == 8) {
                                let barColor = webtopUtility.getGreenColor(),
                                    value = '';
                                if (valueType == 'measured') {
                                    value = metric.actual;
                                } else if (valueType == 'deviation') {
                                    value = metric.deviation;
                                }
                                if (value || value === 0 || isShowNullValue) {
                                    if (value || value === 0) {
                                        if (maxValue || maxValue === 0) {
                                            maxValue = maxValue > value ? maxValue : value;
                                        } else {
                                            maxValue = value;
                                        }
                                        if (minValue || minValue === 0) {
                                            minValue = minValue < value ? minValue : value;
                                        } else {
                                            minValue = value;
                                        }
                                    }
                                    if (isSpecToleranceSet(tolerance) && value > tolerance.SpecUpper) {
                                        barColor = webtopUtility.getRedColor();
                                    }
                                    if (isSpecToleranceSet(tolerance) && tolerance.SpecLower > value) {
                                        barColor = webtopUtility.getBlueColor();
                                    }
                                    if (metric.flag == 4 || metric.flag == 8) {
                                        barColor = webtopUtility.getGrayColor();
                                    }
                                    const xValue = value && value > 0 ? '+' + value : value;
                                    xAxis.push(xValue);
                                    yAxis.push({ value: value, itemStyle: { normal: { color: barColor } } });
                                    usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                    lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                }
                            } else {
                                if (isShowNullValue) {
                                    xAxis.push('');
                                    yAxis.push({ value: '' });
                                    usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                    lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                                }
                            }
                        }
                    });
                maxValue = maxValue != null ? objectUtility.toFixed(maxValue + 0.1, 2) : 0.1;
                minValue = minValue != null ? objectUtility.toFixed(minValue - 0.1, 2) : -0.1;
                const dataLength = xAxis.length;
                if (dataLength < 14) {
                    for (let i = 0; i < 14 - dataLength; i++) {
                        xAxis.push('');
                        yAxis.push({ value: '' });
                        usAxis.push({ value: us, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                        lsAxis.push({ value: ls, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                    }
                }
            });
    }
    specUpper = specUpper || specUpper === 0 ? specUpper : '-';
    specLower = specLower || specLower === 0 ? specLower : '-';
    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            textStyle: {
                fontSize: 28,
            },
            show: isShowTooltip !== false,
            formatter: (params) => {
                let tooltipHtml = '';
                params &&
                    params.forEach((param, index) => {
                        let { seriesType, seriesName, value, color, name } = param || {};
                        value = value == 'NaN' ? '0.00' : value;
                        if (!tooltipHtml) {
                            const spanStyle = `display:inline-block;width:10px;height:10px;border-radius:5px;background-color:${color};`;
                            tooltipHtml = `${name}<br/> <span style=${spanStyle}></span> ${seriesName}: ${value} <br/>`;
                        } else {
                            const spanStyle = `display:inline-block;width:10px;height:10px;border-radius:5px;`;
                            tooltipHtml = `${tooltipHtml} <span style=${spanStyle}></span> ${seriesName}: ${value} <br/>`;
                        }
                    });
                return tooltipHtml;
            },
        },
        grid: {
            show: true,
            borderColor: webtopUtility.getBlackColor(),
            borderWidth: 1,
            top: 5,
            left: state == 'export' ? 20 : 40,
            right: 1,
            bottom: isShowXLabel ? (state == 'export' ? 20 : 40) : 5,
            containLabel: false,
        },
        xAxis: {
            type: 'category',
            show: isShowXLabel,
            axisLabel: {
                rotate: 90,
                interval: yAxis.length < 15 ? 0 : 'auto',
                margin: 6,
                textStyle: {
                    fontSize: state == 'export' ? 12 : 6,
                    color: webtopUtility.getBlackColor(),
                    fontWeight: 'normal',
                    fontFamily: 'Arial',
                },
            },
            axisTick: {
                show: false,
                length: 3,
                alignWithLabel: true,
            },
            splitLine: {
                show: false,
            },
            data: xAxis,
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                margin: 8,
                interval: 2,
                textStyle: {
                    fontSize: state == 'export' ? 12 : 6,
                    color: webtopUtility.getBlackColor(),
                    fontWeight: 'normal',
                    fontFamily: 'Arial',
                },
            },
            axisTick: {
                length: 3,
            },
            splitLine: {
                show: false,
            },
            min: minValue,
            max: maxValue,
        },
        series: [
            {
                name: valueType == 'deviation' ? lang.deviation : lang.measured,
                type: chartType,
                data: yAxis,
                symbol: 'circle',
                showAllSymbol: true,
                symbolSize: 6,
                lineStyle: { normal: { color: webtopUtility.getGrayColor(), width: 1 } },
            },
            {
                name: 'us',
                type: 'line',
                data: usAxis,
                symbolSize: 0,
                lineStyle: { normal: { color: webtopUtility.getRedColor(), width: 1, type: 'dashed' } },
            },
            {
                name: 'ls',
                type: 'line',
                data: lsAxis,
                symbolSize: 0,
                lineStyle: { normal: { color: webtopUtility.getRedColor(), width: 1, type: 'dashed' } },
            },
        ],
    };
    return option;
}
/*--------------------------------------------- Dimension chart setting end ---------------------------------------------*/

/*--------------------------------------------- FM out-of-tolerance distribution chart setting start ---------------------------------------------*/
export function setDistributionChart(chartData, chartSet) {
    const { isShowTooltip, lang } = chartSet || {};
    let xAxis = [];
    let yAxis = [];
    let greenYAxis = [];
    let yellowYAxis = [];
    let redYAxis = [];
    if (chartData) {
        const { totalOutOfTolerances, outOfToleranceGroups } = chartData;
        outOfToleranceGroups &&
            outOfToleranceGroups.forEach((item) => {
                const { data, name } = item;
                const dataLength = data.length || '';
                yAxis.push({ value: dataLength, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                xAxis.push(name);
            });
        if (totalOutOfTolerances) {
            let total = 0;
            Object.keys(totalOutOfTolerances).forEach((key) => {
                const outOfTolerances = totalOutOfTolerances[key];
                const len = outOfTolerances.length;
                outOfTolerances && (total += len);
                if (key == 'green' && len) {
                    greenYAxis.push({ value: len, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                }
                if (key == 'yellow' && len) {
                    yellowYAxis.push({ value: len, itemStyle: { normal: { color: webtopUtility.getYellowColor() } } });
                }
                if (key == 'red' && len) {
                    redYAxis.push({ value: len, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                }
            });
            xAxis.unshift(total);
            yAxis.unshift({ value: '', itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
        }
    }

    const barWidth = '30%';
    const labelColor = webtopUtility.getBlackColor();
    const borderColor = webtopUtility.getBlackColor();
    const borderWidth = 1;
    const labelFontSize = 8;
    return {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: false,
        },
        grid: {
            top: 10,
            left: 2,
            right: 2,
            bottom: 2,
            containLabel: true,
        },
        xAxis: {
            type: 'category',
            data: xAxis,
            axisTick: {
                show: false,
            },
        },
        yAxis: {
            type: 'value',
            min: 0,
            splitLine: {
                show: false,
            },
        },
        series: [
            {
                type: 'bar',
                stack: 'distribution',
                barWidth: barWidth,
                data: greenYAxis,
                label: {
                    normal: {
                        show: greenYAxis.length ? true : false,
                        textStyle: {
                            color: '#000',
                            fontSize: labelFontSize,
                        },
                    },
                },
                itemStyle: {
                    normal: {
                        borderWidth: borderWidth,
                        borderColor: borderColor,
                    },
                },
            },
            {
                type: 'bar',
                stack: 'distribution',
                barWidth: barWidth,
                data: yellowYAxis,
                label: {
                    normal: {
                        show: yellowYAxis.length ? true : false,
                        textStyle: {
                            color: '#000',
                            fontSize: labelFontSize,
                        },
                    },
                },
                itemStyle: {
                    normal: {
                        borderWidth: borderWidth,
                        borderColor: borderColor,
                    },
                },
            },
            {
                type: 'bar',
                stack: 'distribution',
                barWidth: barWidth,
                data: redYAxis,
                label: {
                    normal: {
                        show: redYAxis.length ? true : false,
                        textStyle: {
                            color: '#000',
                            fontSize: labelFontSize,
                        },
                    },
                },
                itemStyle: {
                    normal: {
                        borderWidth: borderWidth,
                        borderColor: borderColor,
                    },
                },
            },
            {
                type: 'bar',
                stack: 'distribution',
                barWidth: barWidth,
                data: yAxis,
                label: {
                    normal: {
                        show: yAxis.length ? true : false,
                        position: 'top',
                        distance: 2,
                        textStyle: {
                            color: '#000',
                            fontSize: labelFontSize,
                        },
                    },
                },
                itemStyle: {
                    normal: {
                        borderWidth: borderWidth,
                        borderColor: borderColor,
                    },
                },
            },
        ],
    };
}
/*--------------------------------------------- FM out-of-tolerance distribution chart setting end ---------------------------------------------*/

/*--------------------------------------------- Histogram chart setting start ---------------------------------------------*/
export function setHistogramChart(chartData, chartSet) {
    const { lang, isShowTooltip } = chartSet || {};
    let xAxis = [],
        yAxis = [];
    if (chartData) {
        chartData.forEach((value) => {
            xAxis.push(value.text);
            yAxis.push({ value: value.value, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
        });
    }

    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: isShowTooltip !== false,
        },
        legend: {
            data: [],
            orient: 'vertical',
            left: 'right',
            selectedMode: false,
        },
        grid: {
            top: 10,
            left: 2,
            right: 2,
            bottom: 2,
            containLabel: true,
        },
        xAxis: [
            {
                type: 'category',
                data: xAxis,
                boundaryGap: ['5%', '5%'],
            },
        ],
        yAxis: [
            {
                type: 'value',
                boundaryGap: ['5%', '5%'],
                min: 0,
            },
        ],
        series: [
            {
                name: lang.amount,
                type: 'bar',
                stack: 'report',
                data: yAxis,
                label: {
                    normal: {
                        show: true,
                        color: webtopUtility.getBlackColor(),
                        textStyle: {
                            fontSize: 12,
                        },
                    },
                },
            },
        ],
    };
    return option;
}
/*--------------------------------------------- Histogram chart setting end ---------------------------------------------*/

/*--------------------------------------------- Control chart setting start ---------------------------------------------*/
export function setControlChart(chartData, chartSet) {
    const { lang, isShowTooltip } = chartSet || {};
    let yTopAxis = [],
        topUpperLimit = [],
        topLowerLimit = [],
        topCenter = [],
        topSubGroupCode = [],
        topTitle = '',
        yBottomAxis = [],
        bottomCenter = [],
        bottomLowerLimit = [],
        bottomUpperLimit = [],
        bottomSubGroupCode = [],
        bottomTitle = '';
    let topSubGroups = [],
        bottomSubGroups = [];
    let topChartTitle = lang.averageControlChart;
    let bottomChartTitle = lang.rangeControlChart;
    let hasTopData = false;
    let hasBottomData = false;
    if (chartData && chartData.length) {
        let tCenter = (chartData[0].lowerLimit + chartData[0].upperLimit) / 2;
        topSubGroups = chartData[0].subGroups;
        topTitle = chartData[0].controlChartMode;
        if (topTitle == 'Individual') {
            topChartTitle = lang.IndividualControlChart;
        }
        topSubGroups.forEach((group) => {
            let xName = lang.subGroupCode + ':' + group.name;
            topSubGroupCode.push(xName);
            topCenter.push(tCenter ? objectUtility.toFixed(tCenter, 2) : tCenter);
            topLowerLimit.push(chartData[0].lowerLimit ? objectUtility.toFixed(chartData[0].lowerLimit, 2) : chartData[0].lowerLimit);
            topUpperLimit.push(chartData[0].upperLimit ? objectUtility.toFixed(chartData[0].upperLimit, 2) : chartData[0].upperLimit);
            let topColor = webtopUtility.getGreenColor();
            if (chartData[0].lowerLimit > group.value || chartData[0].upperLimit < group.value) {
                topColor = webtopUtility.getRedColor();
            }
            hasTopData = true;
            yTopAxis.push({ value: group.value ? objectUtility.toFixed(group.value, 2) : group.value, itemStyle: { normal: { color: topColor } } });
        });

        bottomSubGroups = chartData[1].subGroups;
        bottomTitle = chartData[1].controlChartMode;
        if (bottomTitle == 'StandardDeviation') {
            bottomChartTitle = lang.sigmaControlChart;
        } else if (bottomTitle == 'MovingRange') {
            bottomChartTitle = lang.movingRangeControlChart;
        }
        let bCenter = (chartData[1].lowerLimit + chartData[1].upperLimit) / 2;
        bottomSubGroups.forEach((group) => {
            let xName = lang.subGroupCode + ':' + group.name;
            bottomSubGroupCode.push(xName);
            bottomCenter.push(bCenter ? objectUtility.toFixed(bCenter, 2) : bCenter);
            bottomLowerLimit.push(chartData[1].lowerLimit ? objectUtility.toFixed(chartData[1].lowerLimit, 2) : chartData[1].lowerLimit);
            bottomUpperLimit.push(chartData[1].upperLimit ? objectUtility.toFixed(chartData[1].upperLimit, 2) : chartData[1].upperLimit);
            let bottomColor = webtopUtility.getGreenColor();
            if (chartData[1].lowerLimit > group.value || chartData[1].upperLimit < group.value) {
                bottomColor = webtopUtility.getRedColor();
            }
            hasBottomData = true;
            yBottomAxis.push({ value: group.value ? objectUtility.toFixed(group.value, 2) : group.value, itemStyle: { normal: { color: bottomColor } } });
        });
    }

    let limitStyle = {
        color: webtopUtility.getRedColor(),
        lineStyle: { type: 'dashed', width: 1 },
    };

    let topOption = {
        animation: false,
        title: {
            text: topChartTitle,
            textBaseline: 'top',
            textStyle: {
                fontSize: 10,
            },
        },
        tooltip: {
            trigger: 'axis',
            show: isShowTooltip !== false,
        },
        grid: {
            top: 25,
            left: 2,
            right: 2,
            bottom: 5,
            containLabel: true,
        },
        xAxis: {
            type: 'category',
            show: false,
            data: topSubGroupCode,
        },
        yAxis: {
            type: 'value',
            min: hasTopData ? null : -1,
            max: hasTopData ? null : 1,
        },
        series: [
            {
                name: lang.centreLine,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data: topCenter,
                itemStyle: { normal: { color: webtopUtility.getGreyishColor(), lineStyle: { width: 1 } } },
            },
            {
                name: lang.upperControlLimit,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data: topUpperLimit,
                itemStyle: { normal: limitStyle },
            },
            {
                name: lang.lowerControlLimit,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data: topLowerLimit,
                itemStyle: { normal: limitStyle },
            },
            {
                name: topTitle,
                type: 'line',
                symbol: 'circle',
                symbolSize: 6,
                showAllSymbol: true,
                data: yTopAxis,
                itemStyle: { normal: { color: webtopUtility.getGrayColor(), lineStyle: { width: 1 } } },
            },
        ],
    };

    let bottomOption = {
        animation: false,
        title: {
            text: bottomChartTitle,
            textBaseline: 'top',
            textStyle: {
                fontSize: 10,
            },
        },
        tooltip: {
            trigger: 'axis',
            show: yBottomAxis.length ? true : false,
        },
        grid: {
            top: 25,
            left: '0.5%',
            right: 0,
            bottom: 5,
            containLabel: true,
        },
        xAxis: {
            type: 'category',
            show: false,
            data: bottomSubGroupCode,
        },
        yAxis: {
            type: 'value',
            min: hasBottomData ? null : -1,
            max: hasBottomData ? null : 1,
        },
        series: [
            {
                name: lang.centreLine,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data: bottomCenter,
                itemStyle: { normal: { color: webtopUtility.getGreyishColor(), lineStyle: { width: 1 } } },
            },
            {
                name: lang.upperControlLimit,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data: bottomUpperLimit,
                itemStyle: { normal: limitStyle },
            },
            {
                name: lang.lowerControlLimit,
                type: 'line',
                symbol: 'none',
                symbolSize: 0,
                data: bottomLowerLimit,
                itemStyle: { normal: limitStyle },
            },
            {
                name: bottomTitle,
                type: 'line',
                symbol: 'circle',
                symbolSize: 6,
                showAllSymbol: true,
                data: yBottomAxis,
                itemStyle: { normal: { color: webtopUtility.getGrayColor(), lineStyle: { width: 1 } } },
            },
        ],
    };
    return { topOption, bottomOption };
}
/*--------------------------------------------- Control chart setting end ---------------------------------------------*/

/*--------------------------------------------- Cii chart setting start ---------------------------------------------*/
export function setCIIChart(chartData, chartSet) {
    const { targetLineValue, lang, isShowTooltip } = chartSet || {};
    let xAxis = [],
        yAxis = [],
        targetLineYAxis = [];
    let hasCIIData = false;
    if (chartData) {
        chartData.forEach((ciiStatistic) => {
            let date = ciiStatistic.beginTime ? DateTime.parse(ciiStatistic.beginTime).toString() : '';
            xAxis.push(date);
            let ciiValue = ciiStatistic.value ? objectUtility.toFixed(ciiStatistic.value, 2) * 1 : '';

            let colorVal = webtopUtility.getGreenColor();
            if (ciiValue > targetLineValue) {
                colorVal = webtopUtility.getRedColor();
            }
            hasCIIData = true;
            yAxis.push({ value: ciiValue, itemStyle: { normal: { color: colorVal } } });
            targetLineYAxis.push(targetLineValue);
        });
    }

    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: isShowTooltip !== false,
        },
        grid: {
            top: 5,
            left: 2,
            right: 2,
            bottom: hasCIIData ? 2 : 5,
            containLabel: true,
        },
        xAxis: {
            type: 'category',
            data: xAxis,
            boundaryGap: ['5%', '5%'],
        },
        yAxis: {
            type: 'value',
            boundaryGap: ['5%', '5%'],
            min: hasCIIData ? null : -1,
            max: hasCIIData ? null : 1,
        },
        series: [
            {
                name: 'CII',
                type: 'line',
                symbol: 'circle',
                symbolSize: 6,
                showAllSymbol: true,
                itemStyle: { normal: { color: webtopUtility.getGrayColor(), lineStyle: { width: 1 } } },
                data: yAxis,
            },
            {
                name: lang.targetLine,
                type: 'line',
                symbol: 'none',
                itemStyle: { normal: { color: webtopUtility.getRedColor(), lineStyle: { width: 1 } } },
                data: targetLineYAxis,
            },
        ],
    };
    return option;
}
/*--------------------------------------------- Cii chart setting end ---------------------------------------------*/

/*--------------------------------------------- CP/CPK/PP/PPK/SixSigma chart setting start ---------------------------------------------*/
export function setRangeStatisticsChart(chartData, subChartData, chartSet) {
    let { showFormatter, periodType, reportDurationType, spec, reject, reportStatType, lang, reportType, isShowTooltip } = chartSet || {};
    if (periodType) {
        periodType = parseInt(periodType, 10);
    }
    if (reportDurationType) {
        reportDurationType = parseInt(reportDurationType, 10);
    }
    const showType = periodType == 16 ? reportDurationType : periodType;
    let legend = [],
        series = [],
        xAxis = [],
        yMinValue = null,
        yMaxValue = null,
        bottomMargin = '40px';
    if (chartData) {
        chartData.forEach((menu, index) => {
            legend.push(menu.name);
            let statistics = menu.statistics;
            let yAxis = [];
            statistics.forEach((item, i) => {
                let dateTime = item.beginTime ? DateTime.parse(item.beginTime).toString() : '';
                let xData = dateTime.substring(0, 10);
                if (showType == 8) {
                    bottomMargin = '70px';
                    xData = dateTime.substring(0, 7);
                } else if (showType == 1) {
                    bottomMargin = '70px';
                    xData = dateTime;
                } else if (showType == 4) {
                    xData = 'WK' + getWeekNumber(dateTime);
                }

                if (index == 0) {
                    xAxis.push(xData);
                }
                yAxis.push(item.value);
            });
            if (subChartData) {
                const subChartDataItem = subChartData[index] || {};
                const subItems = subChartDataItem.statistics;
                subItems &&
                    subItems.forEach((subItem) => {
                        let subDateTime = subItem.beginTime ? DateTime.parse(subItem.beginTime).toString() : '';
                        let xSubData = subDateTime.substring(0, 10);
                        if (showType == 2 || showType == 'daily') {
                            xSubData = subDateTime;
                            bottomMargin = '70px';
                        } else if (showType == 4 || showType == 'weekly') {
                            let dateArray = subDateTime.substring(0, 10).split('-');
                            let day = new Date(parseInt(dateArray[0]), parseInt(dateArray[1]) - 1, parseInt(dateArray[2])).getDay();
                            let week = lang.week;
                            xSubData = 'WK' + getWeekNumber(subDateTime) + '/' + week[day];
                        }
                        if (index == 0) {
                            xAxis.push(xSubData);
                        }
                        yAxis.push(subItem.value);
                    });
            }
            let colorBar = webtopUtility.getGreenColor();
            const reportName = reportStatType && reportStatType != '6σ' ? reportStatType.toLocaleUpperCase() : reportStatType;
            if (menu.name == `${reportName}≥${reject}`) {
                colorBar = webtopUtility.getRedColor();
                if (reportType == 'cp(k)/pp(k)') {
                    colorBar = webtopUtility.getGreenColor();
                }
            } else if (menu.name == `${reject}>${reportName}≥${spec}`) {
                colorBar = webtopUtility.getYellowColor();
            } else if (menu.name == `${spec}>${reportName}`) {
                colorBar = webtopUtility.getGreenColor();
                if (reportType == 'cp(k)/pp(k)') {
                    colorBar = webtopUtility.getRedColor();
                }
            }
            series.push({
                name: menu.name,
                type: 'bar',
                stack: 'abc',
                data: yAxis,
                itemStyle: {
                    normal: {
                        color: colorBar,
                    },
                },
            });
        });

        if (showFormatter == 'percentage') {
            series = getPercentData(series);
            yMinValue = 0;
            yMaxValue = 100;
        }
    }
    let option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: isShowTooltip !== false,
            formatter: (params) => {
                return formatTooltip(params, showFormatter);
            },
        },
        legend: {
            orient: 'horizontal',
            selectedMode: false,
            x: 'center',
            show: legend && legend.length ? true : false,
            data: legend,
        },
        grid: {
            top: legend && legend.length ? 30 : 5,
            left: 5,
            right: 0,
            bottom: 5,
            containLabel: true,
        },
        xAxis: {
            type: 'category',
            axisLabel: {
                rotate: 65,
                interval: xAxis.length > 35 ? 'auto' : 0,
                textStyle: {
                    fontSize: 6,
                },
            },
            data: xAxis,
        },
        yAxis: {
            type: 'value',
            scale: true,
            min: xAxis.length ? yMinValue : showFormatter == 'percentage' ? 0 : -1,
            max: xAxis.length ? yMaxValue : showFormatter == 'percentage' ? 100 : 1,
            splitNumber: showFormatter == 'percentage' ? 10 : 5,
            axisLabel: {
                formatter: showFormatter == 'percentage' ? '{value}%' : '{value}',
            },
        },
        series: series,
    };
    return option;
}
/*--------------------------------------------- CP/CPK/PP/PPK/SixSigma chart setting end ---------------------------------------------*/

/*--------------------------------------------- Qualification rate chart setting start ---------------------------------------------*/
export function setQualificationRateChart(chartData, chartSet, callback) {
    const {
        showFormatter = 'percentage',
        reportGroupType = 'cycle',
        isTrendSelected,
        isSpecSelected,
        isRejectSelected,
        isUndeterminedSelected,
        countBy = 'byChar',
        lang,
        isShowLegend,
        isShow,
        isShowTooltip,
    } = chartSet || {};
    let series = [],
        xAxis = [],
        yAxisGreen = [],
        yAxisYellow = [],
        yAxisRed = [],
        yAxisFuchsia = [],
        yAxisGray = [],
        yMinValue = 0,
        yMaxValue = null,
        legend = [],
        isGreen = false,
        isGray = false,
        isRed = false,
        isFuchsia = false,
        isYellow = false,
        greenName = null,
        yellowName = null,
        redName = null,
        fuchsiaName = null;
    let passRateLine = null,
        averagePassRateLine = null,
        averagePassRateYAxis = [],
        alarmLine = null,
        alarmYAxis = [];
    let sampleCount = 1;
    let barLabels = [];
    let hasData = false;
    if (chartData) {
        function setRate(rate) {
            let greenData = 0,
                yellowData = 0,
                redData = 0,
                fuchsiaData = 0,
                grayData = 0,
                total = 0;
            let { measuredCount = 0, undeterminedCount = 0, inTrendCount = 0, inSpecCount = 0, inRejectCount = 0 } = rate;

            if (countBy == 'byPoint') {
                measuredCount = rate.measuredPointCount || 0;
                undeterminedCount = rate.undeterminedPointCount || 0;
                inTrendCount = rate.inTrendPointCount || 0;
                inSpecCount = rate.inSpecPointCount || 0;
                inRejectCount = rate.inRejectPointCount || 0;
            }

            if (isUndeterminedSelected) {
                grayData = undeterminedCount;
                legend.push('Undetermined');
                isGray = true;
            }
            if (!isTrendSelected && !isRejectSelected) {
                isGreen = true;
                isRed = true;
                greenName = '≤Spec';
                redName = '>Spec';

                greenData = inSpecCount;
                legend.push(greenName);
                redData = measuredCount - inSpecCount;
                legend.push(redName);
            } else if (isTrendSelected && !isRejectSelected) {
                isGreen = true;
                isYellow = true;
                isRed = true;
                greenName = '≤Trend';
                yellowName = 'Trend~Spec';
                redName = '>Spec';
                greenData = inTrendCount;
                legend.push(greenName);
                yellowData = inSpecCount - inTrendCount;
                legend.push(yellowName);
                redData = measuredCount - inSpecCount;
                legend.push(redName);
            } else if (!isTrendSelected && isRejectSelected) {
                isGreen = true;
                isRed = true;
                isFuchsia = true;
                greenName = '≤Spec';
                redName = 'Spec~Reject';
                fuchsiaName = '>Reject';
                greenData = inSpecCount;
                legend.push(greenName);
                redData = inRejectCount - inSpecCount;
                legend.push(redName);
                fuchsiaData = measuredCount - inRejectCount;
                legend.push(fuchsiaName);
            } else if (isTrendSelected && isRejectSelected) {
                isGreen = true;
                isYellow = true;
                isRed = true;
                isFuchsia = true;
                greenName = '≤Trend';
                yellowName = 'Trend~Spec';
                redName = 'Spec~Reject';
                fuchsiaName = '>Reject';
                greenData = inTrendCount;
                legend.push(greenName);
                yellowData = inSpecCount - inTrendCount;
                legend.push(yellowName);
                redData = inRejectCount - inSpecCount;
                legend.push(redName);
                fuchsiaData = measuredCount - inRejectCount;
                legend.push(fuchsiaName);
            }
            if (showFormatter == 'number') {
                yAxisGreen.push(greenData);
                yAxisYellow.push(yellowData);
                yAxisRed.push(redData);
                yAxisFuchsia.push(fuchsiaData);
                yAxisGray.push(grayData);
                barLabels.push(greenData + yellowData);
            } else {
                yMinValue = 0;
                yMaxValue = 100;
                total = greenData + yellowData + redData + fuchsiaData + grayData;
                if (passRateLine) {
                    if (((greenData + yellowData) * 100) / total) {
                        sampleCount = sampleCount + 1;
                        passRateLine = passRateLine + ((greenData + yellowData) * 100) / total;
                    }
                } else {
                    passRateLine = ((greenData + yellowData) * 100) / total;
                }
                let greenPercentage = total ? (greenData / total) * 100 : 0.0;
                let yellowPercentage = total ? (yellowData / total) * 100 : 0.0;
                yAxisGreen.push({
                    value: total && greenData ? objectUtility.toFixed((greenData * 100) / total, 1) : '0.0',
                });
                yAxisYellow.push({
                    value: total && yellowData ? objectUtility.toFixed((yellowData * 100) / total, 1) : '0.0',
                });
                yAxisRed.push({
                    value: total && redData ? objectUtility.toFixed((redData * 100) / total, 1) : '0.0',
                });
                yAxisFuchsia.push({
                    value: total && fuchsiaData ? objectUtility.toFixed((fuchsiaData * 100) / total, 1) : '0.0',
                });
                yAxisGray.push({
                    value: total && grayData ? objectUtility.toFixed((grayData * 100) / total, 1) : '0.0',
                });

                let label = greenPercentage + yellowPercentage;
                barLabels.push(label ? `${objectUtility.toFixed(label, 1)}%` : '');
            }
        }
        if (reportGroupType === 'cycle') {
            chartData.forEach((rate) => {
                setRate(rate);
                const time = rate.beginTime ? DateTime.parse(rate.beginTime).toString() : '';
                let xAxisLabel = rate.name + ' / ' + time;
                xAxis.push(xAxisLabel);
            });
        } else if (reportGroupType === 'region') {
            chartData.forEach((rate) => {
                setRate(rate);
                let name = rate.name || lang.overall;
                xAxis.push(name);
            });
        } else if (reportGroupType === 'period') {
            chartData.forEach((rate) => {
                setRate(rate);
                const beginTime = rate.beginTime ? DateTime.parse(rate.beginTime).toString() : '';
                xAxis.push(beginTime);
            });
        }
        if (showFormatter == 'percentage') {
            averagePassRateLine = sampleCount && passRateLine ? objectUtility.toFixed(passRateLine / sampleCount, 2) : '';
            alarmLine = averagePassRateLine - 5 || '';
            chartData.forEach((item) => {
                averagePassRateYAxis.push(averagePassRateLine);
                alarmYAxis.push(alarmLine);
            });
        }
        let dataLength = xAxis.length;
        if (dataLength < 14) {
            const lengthDiff = 14 - dataLength;
            for (let i = 0; i < lengthDiff; i++) {
                xAxis.push('');
                barLabels.push('');
                dataLength && averagePassRateYAxis.push(averagePassRateLine);
                dataLength && alarmYAxis.push(alarmLine);
                isGreen && yAxisGreen.push('');
                isYellow && yAxisYellow.push('');
                isRed && yAxisRed.push('');
                isFuchsia && yAxisFuchsia.push('');
                isUndeterminedSelected && yAxisGray.push('');
            }
        }
        if (averagePassRateYAxis && averagePassRateYAxis.length) {
            series.push({
                name: lang.meanQualificationRate,
                type: 'line',
                stack: 'averagePassRate',
                symbol: 'none',
                data: averagePassRateYAxis,
                lineStyle: {
                    normal: {
                        color: webtopUtility.getBlueColor(),
                        width: 2,
                    },
                },
                markLine: {
                    animation: false,
                    silent: true,
                    lineStyle: {
                        normal: {
                            color: webtopUtility.getBlueColor(),
                            width: 2,
                            type: 'solid',
                        },
                    },
                    data: [
                        [
                            {
                                type: 'average',
                                x: 60,
                                symbol: 'none',
                            },
                            {
                                type: 'average',
                                x: '100%',
                                symbol: 'none',
                                label: {
                                    normal: {
                                        formatter: '',
                                    },
                                },
                            },
                        ],
                    ],
                },
            });
        }
        if (alarmYAxis && alarmYAxis.length) {
            series.push({
                name: lang.alarmLine,
                type: 'line',
                stack: 'alarm',
                symbol: 'none',
                data: alarmYAxis,
                lineStyle: {
                    normal: {
                        color: webtopUtility.getRedColor(),
                        width: 2,
                    },
                },
                markLine: {
                    animation: false,
                    silent: true,
                    lineStyle: {
                        normal: {
                            color: webtopUtility.getRedColor(),
                            width: 2,
                            type: 'solid',
                        },
                    },
                    data: [
                        [
                            {
                                type: 'average',
                                x: 60,
                                symbol: 'none',
                            },
                            {
                                type: 'average',
                                x: '100%',
                                symbol: 'none',
                                label: {
                                    normal: {
                                        formatter: '',
                                    },
                                },
                            },
                        ],
                    ],
                },
            });
        }

        const barWidth = '60%';
        const borderColor = webtopUtility.getBlackColor();
        const borderWidth = 1;
        if (isGreen) {
            const greenObj = {
                key: 1,
                name: greenName,
                type: 'bar',
                barWidth: barWidth,
                stack: 'report',
                data: yAxisGreen,
                itemStyle: {
                    normal: {
                        color: webtopUtility.getGreenColor(),
                        borderWidth: borderWidth,
                        borderColor: borderColor,
                    },
                },
            };
            series.push(greenObj);
        }
        if (isYellow) {
            const yellowObj = {
                key: 2,
                name: yellowName,
                type: 'bar',
                barWidth: barWidth,
                stack: 'report',
                data: yAxisYellow,
                itemStyle: {
                    normal: {
                        color: webtopUtility.getYellowColor(),
                        borderWidth: borderWidth,
                        borderColor: borderColor,
                    },
                },
            };
            series.push(yellowObj);
        }
        if (isRed) {
            const redObj = {
                key: 3,
                name: redName,
                type: 'bar',
                barWidth: barWidth,
                stack: 'report',
                data: yAxisRed,
                itemStyle: {
                    normal: {
                        color: webtopUtility.getRedColor(),
                        borderWidth: borderWidth,
                        borderColor: borderColor,
                    },
                },
            };
            series.push(redObj);
        }
        if (isFuchsia) {
            const fuchsiaObj = {
                key: 4,
                name: fuchsiaName,
                type: 'bar',
                barWidth: barWidth,
                stack: 'report',
                data: yAxisFuchsia,
                itemStyle: {
                    normal: {
                        color: webtopUtility.getFuchsiaColor(),
                        borderWidth: borderWidth,
                        borderColor: borderColor,
                    },
                },
            };
            series.push(fuchsiaObj);
        }
        if (isUndeterminedSelected) {
            const grayObj = {
                key: 5,
                name: 'Undetermined',
                barWidth: barWidth,
                type: 'bar',
                stack: 'report',
                data: yAxisGray,
                itemStyle: {
                    normal: {
                        color: webtopUtility.getGrayColor(),
                        borderWidth: borderWidth,
                        borderColor: borderColor,
                    },
                },
            };
            series.push(grayObj);
        }
    }

    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: isShowTooltip !== false,
            formatter: (params) => {
                return formatTooltip(params, showFormatter);
            },
        },
        legend: {
            data: legend,
            show: isShowLegend && legend && legend.length ? true : false,
            orient: 'horizontal',
            left: 'center',
            selectedMode: false,
        },
        grid: {
            show: true,
            borderColor: webtopUtility.getBlackColor(),
            borderWidth: 1,
            top: isShowLegend && legend && legend.length ? 30 : 8,
            left: 60,
            right: 1,
            bottom: 8,
            containLabel: false,
        },
        xAxis: {
            type: 'category',
            data: xAxis,
            axisTick: {
                show: false,
            },
            show: false,
        },
        yAxis: {
            type: 'value',
            boundaryGap: ['5%', '5%'],
            min: yMinValue,
            max: yMaxValue,
            splitNumber: showFormatter == 'percentage' ? 10 : 5,
            axisLabel: {
                formatter: showFormatter == 'percentage' ? '{value}%' : null,
            },
            axisTick: {
                show: false,
            },
            splitLine: {
                show: false,
                lineStyle: {
                    color: webtopUtility.getBlackColor(),
                },
            },
        },
        series: series,
    };
    callback && callback(averagePassRateYAxis && averagePassRateYAxis[0], alarmYAxis && alarmYAxis[0], barLabels);
    return option;
}

function setLabelShowFormatter(value, showType) {
    let formatterHtml = null;
    if (value != null && 0 != value) {
        if (showType == 'percentage') {
            formatterHtml = `${value}%`;
        }
    } else {
        formatterHtml = '';
    }
    return formatterHtml;
}

export function formatTooltip(params, format) {
    let tooltipHtml = '';
    params &&
        params.forEach((param, index) => {
            let { seriesType, seriesName, value, color, name } = param || {};
            const spanStyle = `display:inline-block;width:10px;height:10px;border-radius:5px;background-color:${color}`;
            if (seriesType != 'line') {
                value = value == 'NaN' ? '0.00' : value;
                value = format == 'percentage' ? `${value}%` : value;
                if (!tooltipHtml) {
                    tooltipHtml = `${name}<br/> <span style=${spanStyle}></span> ${seriesName}: ${value} <br/>`;
                } else {
                    tooltipHtml = `${tooltipHtml} <span style=${spanStyle}></span> ${seriesName}: ${value} <br/>`;
                }
            }
        });
    return tooltipHtml;
}
/*--------------------------------------------- Qualification rate chart setting end ---------------------------------------------*/

/*--------------------------------------------- Pareto chart setting start ---------------------------------------------*/
function getBaseLineValue(baseLineSet, statType) {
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

export function setParetoChart(chartData, chartSet) {
    const { displayLine, statType, isShowTooltip } = chartSet || {};
    let xAxis = [],
        yAxis = [],
        yLowBaseLineValue = [],
        yUpBaseLineValue = [],
        yMinValue = 0;
    if (chartData) {
        let dataPointList = chartData;
        let baseLineValue = getBaseLineValue(chartSet, statType);
        let totalCount = dataPointList.length,
            index = 0;
        let splitIndex = Math.ceil((totalCount * displayLine) / 100);
        dataPointList.forEach((data) => {
            let value = objectUtility.toFixed(data.value, 2);
            yLowBaseLineValue.push(-baseLineValue);
            yUpBaseLineValue.push(baseLineValue);
            xAxis.push(data.key);
            if (splitIndex == index) {
                yAxis.push({ value: value, itemStyle: { normal: { color: webtopUtility.getBlackColor() } } });
            } else {
                if (statType == 'Average') {
                    yMinValue = null;
                    if (Math.abs(value) <= baseLineValue) {
                        yAxis.push({ value: value, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                    } else {
                        yAxis.push({ value: value, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                    }
                } else if (statType == 'Range' || statType == 'Sigma' || statType == 'SixSigma') {
                    yMinValue = 0;
                    // 极差值、标准差的值越小越好
                    if (value <= baseLineValue) {
                        yAxis.push({ value: value, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                    } else {
                        yAxis.push({ value: value, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                    }
                } else if (statType == 'CP' || statType == 'CPK' || statType == 'SPEC' || statType == 'PP' || statType == 'PPK') {
                    yMinValue = 0;
                    if (statType == 'CPK' || statType == 'PPK') {
                        yMinValue = null;
                    }
                    // CP、CPK的值越大越好
                    if (value >= baseLineValue) {
                        yAxis.push({ value: value, itemStyle: { normal: { color: webtopUtility.getGreenColor() } } });
                    } else {
                        yAxis.push({ value: value, itemStyle: { normal: { color: webtopUtility.getRedColor() } } });
                    }
                }
            }
            index++;
        });
    }

    const hasChartData = yAxis.length;
    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: isShowTooltip !== false,
        },
        grid: {
            top: 10,
            left: 2,
            right: 2,
            bottom: yAxis.length ? 2 : 5,
            containLabel: true,
        },
        xAxis: {
            type: 'category',
            data: xAxis,
            show: false,
        },
        yAxis: {
            type: 'value',
            min: hasChartData ? yMinValue : -1,
            max: hasChartData ? null : 1,
        },
        series: [
            {
                name: statType,
                type: 'bar',
                stack: 'report',
                data: yAxis,
            },
            {
                name: 'upBaseline',
                type: 'line',
                symbol: 'none',
                itemStyle: { normal: { color: webtopUtility.getRedColor(), lineStyle: { width: 1 } } },
                stack: 'upBaseline',
                data: yUpBaseLineValue,
            },
            {
                name: 'lowBaseline',
                type: 'line',
                symbol: 'none',
                itemStyle: { normal: { color: webtopUtility.getRedColor(), lineStyle: { width: 1 } } },
                stack: 'lowBaseline',
                data: yLowBaseLineValue,
            },
        ],
    };
    return option;
}
/*--------------------------------------------- Pareto chart setting end ---------------------------------------------*/

/*--------------------------------------------- Skeleton chart setting end ---------------------------------------------*/
export function setSkeletonChartOption(chartData, chartSet) {
    const {
        features,
        deviationScaleTimes = 100,
        axisYAutoRange,
        axisYMin,
        axisYMax,
        axisXAutoRange,
        axisXMin,
        axisXMax,
        componentState,
        isShowTooltip,
    } = chartSet || {};
    let yAxis = [],
        series = [];
    let xMinValue = null;
    let xMaxValue = null;
    let yMinValue = null;
    let yMaxValue = null;
    if (axisXAutoRange) {
        axisXMin != null && (xMinValue = axisXMin);
        axisXMax != null && (xMaxValue = axisXMax);
    }
    if (axisYAutoRange) {
        axisYMin != null && (yMinValue = axisYMin);
        axisYMax != null && (yMaxValue = axisYMax);
    }
    if (features) {
        if (chartData && (componentState == 'view' || componentState == 'export')) {
            const { dimensions } = chartData;
            const cyclesJson = {};
            dimensions &&
                dimensions.forEach((dimension) => {
                    const { metrics } = dimension;
                    metrics &&
                        metrics.forEach((metric) => {
                            const { id, code, startedAt } = metric.cycle;
                            const cycle = cyclesJson['cycle_' + id] || { code: code, startedAt: startedAt ? DateTime.parse(startedAt).toString() : '' };
                            cycle['dimension_' + metric.dimensionId] = {
                                actual: metric.actual,
                                deviation: metric.deviation,
                                time: metric.time ? DateTime.parse(metric.time).toString() : '',
                            };
                            cyclesJson['cycle_' + id] = cycle;
                        });
                });
            Object.keys(cyclesJson).forEach((cycleKey, index) => {
                const cycleItem = cyclesJson[cycleKey];
                const { startedAt, code } = cycleItem;
                const name = code + ' / ' + startedAt;
                const pointYAxis = [];
                features.forEach((feature) => {
                    let pointX = 0,
                        pointY = 0;
                    if (index === 0) {
                        const yAxisItem = getFeaturesAxisItem(feature);
                        yAxis.push(yAxisItem);
                    }
                    const currentPointX = cycleItem['dimension_' + feature.pointXId];
                    if (currentPointX) {
                        if (feature.useSpecifiedValueX) {
                            pointX = feature.specifiedValueX;
                        } else {
                            if (currentPointX.actual && currentPointX.deviation) {
                                pointX = feature.nominalValueX + currentPointX.deviation * deviationScaleTimes;
                            } else {
                                pointX = feature.nominalValueX;
                            }
                        }
                    }
                    const currentPointY = cycleItem['dimension_' + feature.pointYId];
                    if (currentPointY) {
                        if (feature.useSpecifiedValueY) {
                            pointY = feature.specifiedValueY;
                        } else {
                            if (currentPointY.actual && currentPointY.deviation) {
                                pointY = feature.nominalValueY + currentPointY.deviation * deviationScaleTimes;
                            } else {
                                pointY = feature.nominalValueY;
                            }
                        }
                    }
                    pointYAxis.push([pointX, pointY]);
                });
                if (pointYAxis.length) {
                    const seriesObj = {
                        name: name,
                        smooth: true,
                        type: 'line',
                        symbol: 'circle',
                        symbolSize: 6,
                        itemStyle: {
                            normal: {
                                lineStyle: {
                                    width: 1,
                                },
                            },
                        },
                        data: pointYAxis,
                    };
                    series.push(seriesObj);
                }
            });
        }
        features.forEach((feature) => {
            const yAxisItem = getFeaturesAxisItem(feature);
            yAxis.push(yAxisItem);
        });
        if (yAxis && yAxis.length) {
            series.push({
                type: 'line',
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                itemStyle: {
                    normal: {
                        color: webtopUtility.getGreenColor(),
                        lineStyle: {
                            width: 1,
                            color: webtopUtility.getGreenColor(),
                        },
                    },
                },
                data: yAxis,
            });
        }
    }

    const option = {
        animation: false,
        tooltip: {
            trigger: 'axis',
            show: isShowTooltip !== false,
            axisPointer: {
                show: false,
                type: 'cross',
            },
        },
        grid: {
            top: 8,
            left: 50,
            right: 0,
            bottom: 30,
            containLabel: false,
        },
        xAxis: {
            type: 'value',
            min: xMinValue,
            max: xMaxValue,
            axisTick: {
                show: false,
            },
        },
        yAxis: {
            type: 'value',
            min: yMinValue,
            max: yMaxValue,
            axisTick: {
                show: false,
            },
        },
        series: series,
    };
    return option;
}

function getFeaturesAxisItem(feature) {
    const { nominalValueX, offsetValueX, nominalValueY, offsetValueY, useSpecifiedValueX, useSpecifiedValueY, specifiedValueX, specifiedValueY } =
        feature || {};
    let limitStyle = {
        normal: {
            color: webtopUtility.getGreenColor(),
            width: 1,
        },
    };
    let xValue = specifiedValueX;
    if (!useSpecifiedValueX) {
        xValue = nominalValueX && objectUtility.toFixed(nominalValueX, 2);
        if (offsetValueX) {
            if (xValue) {
                xValue = parseFloat(xValue);
                xValue = xValue + parseInt(offsetValueX, 10);
            } else {
                xValue = parseInt(offsetValueX, 10);
            }
        }
    }
    let yValue = specifiedValueY;
    if (!useSpecifiedValueY) {
        yValue = nominalValueY && objectUtility.toFixed(nominalValueY, 2);
        if (offsetValueY) {
            if (yValue) {
                yValue = parseFloat(yValue);
                yValue = yValue + parseInt(offsetValueY, 10);
            } else {
                yValue = parseInt(offsetValueY, 10);
            }
        }
    }
    return { value: [xValue, yValue], itemStyle: { lineStyle: limitStyle } };
}
/*--------------------------------------------- Skeleton chart setting end ---------------------------------------------*/

/*--------------------------------------------- Percent setting start ---------------------------------------------*/
export function getPercentData(data) {
    if (!data || !data.length) {
        return;
    }
    let yAxisOne = data[0].data;
    let yAxisTwo = data[1].data;
    let yAxisThree = data[2].data;
    let one = [];
    let two = [];
    let three = [];
    yAxisOne.forEach((oneItem, oneIndex) => {
        yAxisTwo.forEach((twoItem, twoIndex) => {
            yAxisThree.forEach((threeItem, threeIndex) => {
                if (oneIndex == twoIndex && oneIndex == threeIndex && threeIndex == twoIndex) {
                    let total = oneItem + twoItem + threeItem;
                    if (total) {
                        one.push(objectUtility.toFixed((oneItem * 100) / total, 2));
                        two.push(objectUtility.toFixed((twoItem * 100) / total, 2));
                        three.push(objectUtility.toFixed((threeItem * 100) / total, 2));
                    } else {
                        one.push(0.0);
                        two.push(0.0);
                        three.push(0.0);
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
export function getWeekNumber(date) {
    if (!date) {
        return;
    }
    date = date.substring(0, 10);
    let dateArray = date.split('-');
    let year = parseInt(dateArray[0]);
    let month = parseInt(dateArray[1]);
    let days = parseInt(dateArray[2]);
    let isLeapYear = year % 400 == 0 || (year % 4 == 0 && year % 100 != 0);
    let yearFirstDay = new Date(year, 0, 1).getDay() || 7;
    let monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (isLeapYear) {
        monthDays[1] = 29;
    }

    monthDays.forEach((day, index) => {
        if (index >= month - 1) {
            return;
        }
        days += day;
    });
    let week = null;
    if (yearFirstDay + days > 365 || yearFirstDay == 1) {
        week = 1;
    } else {
        days -= 7 - yearFirstDay + 1;
        week = Math.ceil(days / 7) + 1;
    }
    return week;
}
/*--------------------------------------------- WeekNumber setting end ---------------------------------------------*/

/*--------------------------------------------- subTime setting start ---------------------------------------------*/
function settingDaySub(date) {
    let subStart = new DateTime(date).addDays(0).getValue();
    let subStartMonth = subStart.getMonth() + 1;
    let subStartTime =
        subStart.getFullYear() +
        '-' +
        (subStartMonth >= 10 ? subStartMonth : '0' + subStartMonth) +
        '-' +
        (subStart.getDate() >= 10 ? subStart.getDate() : '0' + subStart.getDate());

    subStart.setDate(subStart.getDate() + 1);
    let subEndMonth = subStart.getMonth() + 1;
    let subEndTime =
        subStart.getFullYear() +
        '-' +
        (subEndMonth >= 10 ? subEndMonth : '0' + subEndMonth) +
        '-' +
        (subStart.getDate() >= 10 ? subStart.getDate() : '0' + subStart.getDate());
    return { subTimeFrom: subStartTime, subTimeTo: subEndTime };
}

function settingWeekSub(date) {
    let subStart = new DateTime(date).addDays(0).getValue();
    let day = subStart.getDay() || 7;
    subStart.setDate(subStart.getDate() - day + 1);
    let subStartMonth = subStart.getMonth() + 1;
    let subStartTime =
        subStart.getFullYear() +
        '-' +
        (subStartMonth >= 10 ? subStartMonth : '0' + subStartMonth) +
        '-' +
        (subStart.getDate() >= 10 ? subStart.getDate() : '0' + subStart.getDate());

    let subEnd = new DateTime(date).addDays(0).getValue();
    subEnd.setDate(subEnd.getDate() + (7 - day));
    let subEndMonth = subEnd.getMonth() + 1;
    let subEndTime =
        subEnd.getFullYear() +
        '-' +
        (subEndMonth >= 10 ? subEndMonth : '0' + subEndMonth) +
        '-' +
        (subEnd.getDate() >= 10 ? subEnd.getDate() : '0' + subEnd.getDate());
    return { subTimeFrom: subStartTime, subTimeTo: subEndTime };
}

function settingMonthSub(date) {
    let subStart = new DateTime(date).addDays(0).getValue();
    let subMonth = subStart.getMonth() + 1;
    let days = new Date(subStart.getFullYear(), subStart.getMonth() + 1, 0).getDate();
    let firstDay = subStart.getFullYear() + '-' + (subMonth >= 10 ? subMonth : '0' + subMonth) + '-1';
    let lastDay = subStart.getFullYear() + '-' + (subMonth >= 10 ? subMonth : '0' + subMonth) + '-' + (days >= 10 ? days : '0' + days);
    return { subTimeFrom: firstDay, subTimeTo: lastDay };
}

function settingDate(startTime, date, periodType, isShowTime) {
    // if(!date){
    //     date = new Date();
    // }
    if (date.constructor === String) {
        date = new Date(date);
    }
    let endTime = new DateTime(date).addDays(0).getValue();
    let subTimeFrom = undefined;
    let subTimeTo = undefined;
    if (periodType == 2) {
        let days = settingDaySub(date);
        subTimeFrom = days.subTimeFrom;
        subTimeTo = days.subTimeTo;
        endTime.setDate(endTime.getDate() - 2);
    } else if (periodType == 4) {
        let week = settingWeekSub(date);
        subTimeFrom = week.subTimeFrom;
        subTimeTo = week.subTimeTo;
        endTime.setDate(endTime.getDate() - 14);
    } else if (periodType == 8) {
        let subMonth = settingMonthSub(date);
        subTimeFrom = subMonth.subTimeFrom;
        subTimeTo = subMonth.subTimeTo;
        endTime.setMonth(endTime.getMonth() - 2);
    }
    let timeFrom = setReportDateString(endTime, isShowTime);
    if (periodType == 16) {
        const startTimeFormat = setReportDateString(startTime, isShowTime);
        timeFrom = startTimeFormat;
        subTimeFrom = startTimeFormat;
        subTimeTo = startTimeFormat;
    }
    return {
        timeFrom: timeFrom,
        subTimeFrom: subTimeFrom,
        subTimeTo: subTimeTo,
    };
}

export function getDateValues(data) {
    let { timeFrom, timeTo, periodType, reportDurationType } = data;
    periodType && (periodType = parseInt(periodType, 10));
    reportDurationType && (reportDurationType = parseInt(reportDurationType, 10));
    const isShowTime = periodType == 16 && reportDurationType == 1;
    const endTime = setReportDateString(timeTo, isShowTime);
    const dateTime = settingDate(timeFrom, timeTo, periodType, isShowTime);
    const startTime = dateTime.timeFrom;
    const subTimeTo = dateTime.subTimeTo;
    const subTimeFrom = dateTime.subTimeFrom;
    let formData = {
        timeFrom: startTime,
        timeTo: endTime,
        subTimeTo: subTimeTo,
        subTimeFrom: subTimeFrom,
    };
    if (data) {
        formData = Object.assign({}, data, formData);
    }
    return formData;
}

function setReportDateString(adjustTime, isShowTime) {
    const currentDate = new Date();
    if (!adjustTime) {
        return null;
        // adjustTime = currentDate;
    }
    let currentHHmmss = null;
    if (adjustTime.constructor === String) {
        if (adjustTime.length <= 10 && isShowTime) {
            const currentHours = currentDate.getHours();
            const currentMinutes = currentDate.getMinutes();
            const currentSeconds = currentDate.getSeconds();
            currentHHmmss = `${currentHours < 10 ? '0' + currentHours : currentHours}:${currentMinutes < 10 ? '0' + currentMinutes : currentMinutes}:
                            ${currentSeconds < 10 ? '0' + currentSeconds : currentSeconds}`;
        }
        adjustTime = new Date(adjustTime);
    }
    const years = adjustTime.getFullYear();
    const months = adjustTime.getMonth() + 1;
    const days = adjustTime.getDate();
    const hours = adjustTime.getHours();
    const minutes = adjustTime.getMinutes();
    const seconds = adjustTime.getSeconds();
    const monthsFormat = months < 10 ? '0' + months : months;
    const daysFormat = days < 10 ? '0' + days : days;
    const hoursFormat = hours < 10 ? '0' + hours : hours;
    const minutesFormat = minutes < 10 ? '0' + minutes : minutes;
    const secondsFormat = seconds < 10 ? '0' + seconds : seconds;
    if (isShowTime) {
        if (currentHHmmss) {
            return `${years}-${monthsFormat}-${daysFormat} ${currentHHmmss}`;
        }
        return `${years}-${monthsFormat}-${daysFormat} ${hoursFormat}:${minutesFormat}:${secondsFormat}`;
    }
    return `${years}-${monthsFormat}-${daysFormat}`;
}
/*--------------------------------------------- subTime setting end ---------------------------------------------*/
