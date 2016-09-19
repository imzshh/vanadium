/**
 * Created by jianglei on 2016/4/14.
 */
import React, {Component, ProTypes} from  'react';
import * as webtop from '../utilities/webtopUtility';
import echarts, {line, bar} from 'echarts';
import {Spin,message} from 'antd';
class QualificationRateReportChart extends Component {
    render() {
        const {qualificationRate,lang} =this.props;
        if(!qualificationRate){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        const divHeight = {
            height:  'calc(100vh - 260px)',
            minHeight: 300
        };
        return <div ref="container" style={divHeight}></div>
    }

    componentDidMount(){
        if(this.refs.container){
            this.myChart = echarts.init(this.refs.container);
        }
        webtop.addEventHandler('resize', () => {
            const myChart = this.myChart;
            if(myChart){
                myChart.resize();
            }
        });
    }

    componentWillUnmount(){
        webtop.removeEventHandler('resize',()=>{});
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.qualificationRate != this.props.qualificationRate || (!this.props.qualificationRate) || nextProps.showType != this.props.showType;
    }

    componentDidUpdate() {
        if(!this.myChart){
            this.myChart = echarts.init(this.refs.container);
        }
        const myChart = this.myChart;
        const {qualificationRate,showType,animation} =this.props;
        const {isTrendSelected, isSpecSelected, isRejectSelected, isOutofRejectSelected, isUndeterminedSelected} =this.props.data;
        if (!qualificationRate) {
            return;
        }

        let qualificationRateReportBySample = qualificationRate [0],
            qualificationRateReportByRegion = qualificationRate [1],
            qualificationRateReportByPeriod = qualificationRate[2],
            attachedStatisticsReport = qualificationRate [3],
            errorMessage = qualificationRate[4];
        if (errorMessage) {
            message.error(errorMessage);
            return;
        }
        let xAxis = [], yAxisTrend = [], yAxisSpec = [], yAxisReject = [], yAxisOutofReject = [], yAxisUndetermined = [],
            yMinValue = null, yMaxValue = null, legend = [];
        if (qualificationRateReportBySample) {
            qualificationRateReportBySample.forEach(rate=> {
                let trendValue = 0, specValue = 0, rejectValue = 0, outOfRejectValue = 0, undeterminedValue = 0, total = 0;

                if (isTrendSelected && isUndeterminedSelected) {
                    trendValue = rate.value.trendPointsCount;
                    legend.push('Trend');

                    undeterminedValue = rate.value.undeterminedPointsCount;
                    legend.push('Undetermined');
                }
                if (isTrendSelected && !isUndeterminedSelected) {
                    trendValue = rate.value.undeterminedPointsCount + rate.value.trendPointsCount;
                    legend.push('Trend');
                }

                if (isSpecSelected) {
                    specValue = rate.value.specPointsCount - rate.value.trendPointsCount;
                    legend.push('Spec');
                }

                if (isRejectSelected && isOutofRejectSelected) {
                    rejectValue = rate.value.rejectPointsCount - rate.value.specPointsCount;
                    legend.push('Reject');

                    outOfRejectValue = rate.value.outOfRejectPointsCount;
                    legend.push('Out of Reject');
                }
                if (isRejectSelected && !isOutofRejectSelected) {
                    rejectValue = rate.value.rejectPointsCount - rate.value.specPointsCount + rate.value.outOfRejectPointsCount;
                    legend.push('Reject');
                }

                if (showType == 'number') {
                    yAxisTrend.push(trendValue);
                    yAxisReject.push(rejectValue);
                    yAxisSpec.push(specValue);
                    yAxisOutofReject.push(outOfRejectValue);
                    yAxisUndetermined.push(undeterminedValue);
                } else {
                    yMinValue = 0;
                    yMaxValue = 100;
                    total = (trendValue + rejectValue + specValue + undeterminedValue + outOfRejectValue);
                    yAxisTrend.push({
                        value: (trendValue * 100 / total).toFixed(2)
                    });
                    yAxisReject.push({
                        value: (rejectValue * 100 / total).toFixed(2)
                    });
                    yAxisSpec.push({
                        value: (specValue * 100 / total).toFixed(2)
                    });
                    yAxisOutofReject.push({
                        value: (outOfRejectValue * 100 / total).toFixed(2)
                    });
                    yAxisUndetermined.push({
                        value: (undeterminedValue * 100 / total).toFixed(2)
                    });
                }
                xAxis.push(rate.key);
            });
        }
        else if (qualificationRateReportByRegion) {
            qualificationRateReportByRegion.forEach(rate=> {
                let trendValue = 0, specValue = 0, rejectValue = 0, outOfRejectValue = 0, undeterminedValue = 0, total = 0;

                if (isTrendSelected && isUndeterminedSelected) {
                    trendValue = rate.value.trendPointsCount;
                    legend.push('Trend');

                    undeterminedValue = rate.value.undeterminedPointsCount;
                    legend.push('Undetermined');
                }
                if (isTrendSelected && !isUndeterminedSelected) {
                    trendValue = rate.value.undeterminedPointsCount + rate.value.trendPointsCount;
                    legend.push('Trend');
                }

                if (isSpecSelected) {
                    specValue = rate.value.specPointsCount - rate.value.trendPointsCount;
                    legend.push('Spec');
                }

                if (isRejectSelected && isOutofRejectSelected) {
                    rejectValue = rate.value.rejectPointsCount - rate.value.specPointsCount;
                    legend.push('Reject');

                    outOfRejectValue = rate.value.outOfRejectPointsCount;
                    legend.push('Out of Reject');
                }
                if (isRejectSelected && !isOutofRejectSelected) {
                    rejectValue = rate.value.rejectPointsCount - rate.value.specPointsCount + rate.value.outOfRejectPointsCount;
                    legend.push('Reject');
                }

                if (showType == 'number') {
                    yAxisTrend.push(trendValue);
                    yAxisReject.push(rejectValue);
                    yAxisSpec.push(specValue);
                    yAxisOutofReject.push(outOfRejectValue);
                    yAxisUndetermined.push(undeterminedValue);
                } else {
                    yMinValue = 0;
                    yMaxValue = 100;
                    total = (trendValue + rejectValue + specValue + undeterminedValue + outOfRejectValue);
                    yAxisTrend.push({
                        value: (trendValue * 100 / total).toFixed(2)
                    });
                    yAxisReject.push({
                        value: (rejectValue * 100 / total).toFixed(2)
                    });
                    yAxisSpec.push({
                        value: (specValue * 100 / total).toFixed(2)
                    });
                    yAxisOutofReject.push({
                        value: (outOfRejectValue * 100 / total).toFixed(2)
                    });
                    yAxisUndetermined.push({
                        value: (undeterminedValue * 100 / total).toFixed(2)
                    });
                }

                xAxis.push(rate.key);
            });
        } else if (qualificationRateReportByPeriod) {
            qualificationRateReportByPeriod.forEach(rate=> {
                let trendValue = 0, specValue = 0, rejectValue = 0, outOfRejectValue = 0, undeterminedValue = 0, total = 0;

                if (isTrendSelected && isUndeterminedSelected) {
                    trendValue = rate.trendPointsCount;
                    legend.push('Trend');

                    undeterminedValue = rate.undeterminedPointsCount;
                    legend.push('Undetermined');
                }
                if (isTrendSelected && !isUndeterminedSelected) {
                    trendValue = rate.undeterminedPointsCount + rate.trendPointsCount;
                    legend.push('Trend');
                }

                if (isSpecSelected) {
                    specValue = rate.specPointsCount - rate.trendPointsCount;
                    legend.push('Spec');
                }

                if (isRejectSelected && isOutofRejectSelected) {
                    rejectValue = rate.rejectPointsCount - rate.specPointsCount;
                    legend.push('Reject');

                    outOfRejectValue = rate.outOfRejectPointsCount;
                    legend.push('Out of Reject');
                }
                if (isRejectSelected && !isOutofRejectSelected) {
                    rejectValue = rate.rejectPointsCount - rate.specPointsCount + rate.outOfRejectPointsCount;
                    legend.push('Reject');
                }

                if (showType == 'number') {
                    yAxisTrend.push(trendValue);
                    yAxisReject.push(rejectValue);
                    yAxisSpec.push(specValue);
                    yAxisOutofReject.push(outOfRejectValue);
                    yAxisUndetermined.push(undeterminedValue);
                } else {
                    yMinValue = 0;
                    yMaxValue = 100;
                    total = (trendValue + rejectValue + specValue + undeterminedValue + outOfRejectValue);
                    yAxisTrend.push({
                        value: (trendValue * 100 / total).toFixed(2)
                    });
                    yAxisReject.push({
                        value: (rejectValue * 100 / total).toFixed(2)
                    });
                    yAxisSpec.push({
                        value: (specValue * 100 / total).toFixed(2)
                    });
                    yAxisOutofReject.push({
                        value: (outOfRejectValue * 100 / total).toFixed(2)
                    });
                    yAxisUndetermined.push({
                        value: (undeterminedValue * 100 / total).toFixed(2)
                    });
                }

                xAxis.push(rate.beginTime);
            });
        }


        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                data: legend,
                orient: 'horizontal',
                left: 'center',
            },
            grid: {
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
                    min: yMinValue,
                    max: yMaxValue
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