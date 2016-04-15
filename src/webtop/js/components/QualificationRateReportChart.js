/**
 * Created by jianglei on 2016/4/14.
 */
import React, {Component, ProTypes} from  'react';
import echarts, {line, bar} from 'echarts';

class QualificationRateReportChart extends Component {
    render() {
        return <div ref="container" style={{height:600}}></div>
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.qualificationRate != this.props.qualificationRate || (!this.props.qualificationRate);
    }

    componentDidUpdate() {
        const myChart = echarts.init(this.refs.container);
        const {qualificationRate, isTrendSelected, isSpecSelected, isRejectSelected, isOutofRejectSelected, isUndeterminedSelected} =this.props;
        if (!qualificationRate) {
            return;
        }
        let qualificationRateReportBySample = qualificationRate [0],
            qualificationRateReportByRegion = qualificationRate [1],
            qualificationRateReportByPeriod = qualificationRate[2],
            attachedStatisticsReport = qualificationRate [3],
            errorMessage = qualificationRate[4];
        let xAxis = [], yAxisTrend = [], yAxisSpec = [], yAxisReject = [], yAxisOutofReject = [], yAxisUndetermined = [], legend = [];
        if (qualificationRateReportBySample) {
            qualificationRateReportBySample.forEach(rate=> {
                if (isTrendSelected) {
                    yAxisTrend.push(rate.value.trendPointsCount);
                    legend.push('Trend');
                }
                if (isSpecSelected) {
                    yAxisSpec.push(rate.value.specPointsCount);
                    legend.push('Spec');
                }
                if (isRejectSelected) {
                    yAxisReject.push(rate.value.rejectPointsCount);
                    legend.push('Reject');
                }
                if (isOutofRejectSelected) {
                    yAxisOutofReject.push(rate.value.outOfRejectPointsCount);
                    legend.push('Out of Reject');
                }
                if (isUndeterminedSelected) {
                    yAxisUndetermined.push(rate.value.undeterminedPointsCount);
                    legend.push('Undetermined');
                }
                xAxis.push(rate.key);
            });
        }
        else if (qualificationRateReportByRegion) {
            qualificationRateReportByRegion.forEach(rate=> {
                if (isTrendSelected) {
                    yAxisTrend.push(rate.value.trendPointsCount);
                    legend.push('Trend');
                }
                if (isSpecSelected) {
                    yAxisSpec.push(rate.value.specPointsCount);
                    legend.push('Spec');
                }
                if (isRejectSelected) {
                    yAxisReject.push(rate.value.rejectPointsCount);
                    legend.push('Reject');
                }
                if (isOutofRejectSelected) {
                    yAxisOutofReject.push(rate.value.outOfRejectPointsCount);
                    legend.push('Out of Reject');
                }
                if (isUndeterminedSelected) {
                    yAxisUndetermined.push(rate.value.undeterminedPointsCount);
                    legend.push('Undetermined');
                }
                xAxis.push(rate.key);
            });
        } else if (qualificationRateReportByPeriod) {
            qualificationRateReportByPeriod.forEach(rate=> {
                if (isTrendSelected) {
                    yAxisTrend.push(rate.trendPointsCount);
                    legend.push('Trend');
                }
                if (isSpecSelected) {
                    yAxisSpec.push(rate.specPointsCount);
                    legend.push('Spec');
                }
                if (isRejectSelected) {
                    yAxisReject.push(rate.rejectPointsCount);
                    legend.push('Reject');
                }
                if (isOutofRejectSelected) {
                    yAxisOutofReject.push(rate.outOfRejectPointsCount);
                    legend.push('Out of Reject');
                }
                if (isUndeterminedSelected) {
                    yAxisUndetermined.push(rate.undeterminedPointsCount);
                    legend.push('Undetermined');
                }
                xAxis.push(rate.beginTime);
            });
        }


        const option = {
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                data: legend,
                orient: 'vertical',
                left: 'right',
            },
            grid: {
                top: '1%',
                left: '1%',
                right: '1%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: [
                {
                    type: 'category',
                    data: xAxis
                }
            ],
            yAxis: [
                {
                    type: 'value'
                }
            ],
            series: [
                {
                    name: 'Trend',
                    type: 'bar',
                    stack: 'report',
                    data: yAxisTrend,
                    itemStyle: {
                        normal: {
                            color: 'green',
                        }
                    }
                },
                {
                    name: 'Spec',
                    type: 'bar',
                    stack: 'report',
                    data: yAxisSpec,
                    itemStyle: {
                        normal: {
                            color: 'yellow',
                        }
                    }
                },
                {
                    name: 'Reject',
                    type: 'bar',
                    stack: 'report',
                    data: yAxisReject,
                    itemStyle: {
                        normal: {
                            color: 'red',
                        }
                    }
                },
                {
                    name: 'Out of Reject',
                    type: 'bar',
                    stack: 'report',
                    data: yAxisOutofReject,
                    itemStyle: {
                        normal: {
                            color: 'fuchsia',
                        }
                    }
                },
                {
                    name: 'Undetermined',
                    type: 'bar',
                    stack: 'report',
                    data: yAxisUndetermined,
                    itemStyle: {
                        normal: {
                            color: 'gray',
                        }
                    }
                }
            ]
        };

        myChart.setOption(option);
    }
}
module.exports = QualificationRateReportChart;