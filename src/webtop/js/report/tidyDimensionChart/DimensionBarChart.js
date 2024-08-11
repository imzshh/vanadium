import React, { Component } from 'react';
import * as chartUtility from '../../utilities/chartUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as typeUtility from '../../utilities/typeUtility';
import { BarChart, XAxis, YAxis, Tooltip, Bar, Label, Line, Text, Cell, ReferenceLine, CartesianAxis } from 'recharts';

class XAxisTick extends Component {
    render() {
        const { x, y, stroke, payload } = this.props;
        const blackColor = webtopUtility.getBlackColor();
        const fontStyle = {
            fontSize: 12,
            fontFamily: 'Arial',
        };
        return (
            <g transform={`translate(${x},${y + 2})`}>
                <text x={0} y={0} dy={4} textAnchor="end" fill={blackColor} transform="rotate(270) scale(0.5)" style={fontStyle}>
                    {payload.value}
                </text>
            </g>
        );
    }
}

class YAxisTick extends Component {
    render() {
        const { x, y, stroke, payload } = this.props;
        const blackColor = webtopUtility.getBlackColor();
        const fontStyle = {
            fontSize: 12,
            fontFamily: 'Arial',
        };

        let value = payload && payload.value;
        if (payload) {
            const valueFixed = objectUtility.toFixed(payload.value);
            value = payload.value > 0 ? '+' + valueFixed : valueFixed;
        }

        return (
            <g transform={`translate(${x - 2},${y})`}>
                <text x={0} y={0} dy={5} textAnchor="end" fill={blackColor} transform="scale(0.5)" style={fontStyle}>
                    {value}
                </text>
            </g>
        );
    }
}

class CustomTooltip extends Component {
    render() {
        const { active, title } = this.props;
        if (active) {
            const { payload, label } = this.props;
            const subPayload = payload[0] && payload[0].payload;
            const color = subPayload && subPayload.barColor;
            const overTolerance = subPayload && subPayload.overTolerance;
            if (overTolerance == null || !subPayload.deviation) {
                return null;
            }
            return (
                <div className="custom-tooltip v-custom-tooltip-container">
                    <span className="v-custom-tooltip-mark" style={{ backgroundColor: color }}></span>
                    {`${title} : ${overTolerance}`}
                </div>
            );
        }

        return null;
    }
}

class DimensionBarChart extends Component {
    render() {
        const { dataSource, isTooltip = true, lang } = this.props;

        const { specUpper, specLower, barColors, chartData, maxValue, minValue, centerLine } = this.parseDimensionData();

        const dataLength = chartData.length;
        if (!dataLength) {
            return null;
        }

        const redColor = webtopUtility.getRedColor();
        const blackColor = webtopUtility.getBlackColor();

        const interval = dataLength > 14 ? 'preserveStartEnd' : 0;
        const lineWidth = 0.5;

        return (
            <BarChart width={132} height={50} data={chartData} margin={{ top: 2 }}>
                <XAxis
                    dataKey="name"
                    tick={<XAxisTick />}
                    height={20}
                    interval={interval}
                    tickSize={2}
                    axisLine={{ stroke: blackColor, strokeWidth: lineWidth }}
                    tickLine={{ stroke: blackColor, strokeWidth: lineWidth }}
                />
                <YAxis
                    domain={[minValue, maxValue]}
                    tick={<YAxisTick />}
                    width={20}
                    tickSize={2}
                    interval={0}
                    ticks={[maxValue, specUpper, centerLine, specLower, minValue]}
                    axisLine={{ stroke: blackColor, strokeWidth: lineWidth }}
                    tickLine={{ stroke: blackColor, strokeWidth: lineWidth }}
                />
                {isTooltip && <Tooltip wrapperStyle={{ top: -30 }} content={<CustomTooltip title={lang.overTolerance} />} />}
                {maxValue && <ReferenceLine y={maxValue} stroke={blackColor} strokeWidth={lineWidth} />}
                <ReferenceLine y={0} stroke={blackColor} strokeWidth={lineWidth} />
                <ReferenceLine y={specUpper} stroke={redColor} strokeWidth={lineWidth} strokeDasharray="3 3" />
                <ReferenceLine y={specLower} stroke={redColor} strokeWidth={lineWidth} strokeDasharray="3 3" />
                <Bar dataKey="deviation" isAnimationActive={false}>
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={barColors[index]} stroke={blackColor} strokeWidth={0.5} />
                    ))}
                </Bar>
            </BarChart>
        );
    }

    parseDimensionData() {
        const { dataSource } = this.props;
        let centerLine = 0;
        let maxValue = null;
        let minValue = null;
        let chartData = [];
        let barColors = [];
        let specUpper = null;
        let specLower = null;
        if (dataSource) {
            let { dimensions, cycles } = dataSource;
            dimensions &&
                dimensions.forEach((dimension, dimensionIndex) => {
                    const { tolerances, metrics } = dimension;
                    let tolerance = {};
                    if (tolerances) {
                        tolerances.forEach((item) => {
                            tolerance[item.code] = item.value;
                        });
                        specUpper = tolerance.SpecUpper || 0;
                        specLower = tolerance.SpecLower || 0;
                        centerLine = (specUpper + specLower) / 2;
                        maxValue = specUpper + (specUpper - centerLine);
                        minValue = specLower - (centerLine - specLower);
                    }
                    const cyclesJSON = {};
                    metrics &&
                        metrics.forEach((metric) => {
                            if (metric.dimensionId == dimension.id) {
                                let value = metric.deviation;
                                if (metric.flag == 1 || metric.flag == 4 || metric.flag == 8) {
                                    let barColor = webtopUtility.getGreenColor();
                                    if (chartUtility.isSpecToleranceSet(tolerance) && value > tolerance.SpecUpper) {
                                        if (value > tolerance.SpecUpper) {
                                            barColor = webtopUtility.getRedColor();
                                        }
                                    }
                                    if (chartUtility.isSpecToleranceSet(tolerance) && tolerance.SpecLower > value) {
                                        if (value < tolerance.SpecLower) {
                                            barColor = webtopUtility.getBlueColor();
                                        }
                                    }
                                    if (metric.flag == 4 || metric.flag == 8) {
                                        barColor = webtopUtility.getGrayColor();
                                    }
                                    let xValue = typeUtility.isNullOrUndefined(value)
                                        ? ''
                                        : value >= 0
                                        ? '+' + objectUtility.toFixed(value, 2)
                                        : objectUtility.toFixed(value, 2);

                                    cyclesJSON[metric.cycleId] = {
                                        data: {
                                            name: xValue,
                                            deviation: this.adjustDeviationValue(value, maxValue, minValue),
                                            barColor: barColor,
                                            overTolerance: this.parseOverTolerance(value, specLower, specUpper),
                                        },
                                        barColor: barColor,
                                    };
                                } else {
                                    let xValue = typeUtility.isNullOrUndefined(value)
                                        ? ''
                                        : value >= 0
                                        ? '+' + objectUtility.toFixed(value, 2)
                                        : objectUtility.toFixed(value, 2);

                                    cyclesJSON[metric.cycleId] = {
                                        data: {
                                            name: xValue,
                                            deviation: this.adjustDeviationValue(value, maxValue, minValue),
                                            barColor: webtopUtility.getGrayColor(),
                                            overTolerance: this.parseOverTolerance(value, specLower, specUpper),
                                        },
                                        barColor: webtopUtility.getGrayColor(),
                                    };
                                }
                            }
                        });
                    cycles &&
                        cycles.forEach((cycle) => {
                            const cycleJSON = cyclesJSON[cycle.id];
                            if (cycleJSON) {
                                chartData.push(cycleJSON.data);
                                barColors.push(cycleJSON.barColor);
                            } else {
                                chartData.push({
                                    name: '',
                                    deviation: '',
                                    barColor: null,
                                    overTolerance: null,
                                });
                                barColors.push(webtopUtility.getGrayColor());
                            }
                        });
                    const dataLength = chartData.length;
                    if (dataLength < 14) {
                        for (let i = 0; i < 14 - dataLength; i++) {
                            chartData.push({
                                name: '',
                                deviation: '',
                                barColor: null,
                                overTolerance: null,
                            });
                            barColors.push(webtopUtility.getGrayColor());
                        }
                    }
                });
        }
        return { specUpper, specLower, barColors, chartData, maxValue, minValue, centerLine };
    }

    adjustDeviationValue(deviation, maxValue, minValue) {
        if (!deviation) {
            return deviation;
        }
        let adjustDeviation = deviation;
        if (maxValue != null && deviation > 0 && deviation > maxValue) {
            adjustDeviation = maxValue;
        } else if (minValue != null && deviation < 0 && deviation < minValue) {
            adjustDeviation = minValue;
        }
        return adjustDeviation;
    }

    parseOverTolerance(value, specLower = 0, specUpper = 0) {
        if (!value) {
            return 0;
        }
        if (value > 0 && value - specUpper > 0) {
            return objectUtility.toFixed(value - specUpper, 2);
        } else if (value < 0 && value - specLower < 0) {
            return objectUtility.toFixed(specLower - value, 2);
        } else {
            return 0;
        }
    }
}

export default reduxUtility.connectComponent({
    component: DimensionBarChart,
    stateProps: ['lang'],
    actionProps: [],
});
