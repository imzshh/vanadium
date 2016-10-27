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
        this.handleWindowResizeListenEvent = () => {
            const myChart = this.myChart;
            if(myChart){
                myChart.resize();
            }
        };
        webtop.addEventHandler('resize',this.handleWindowResizeListenEvent);
    }

    componentWillUnmount(){
        if(this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === 'function'){
            webtop.removeEventHandler('resize',this.handleWindowResizeListenEvent);
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.qualificationRate != this.props.qualificationRate || (!this.props.qualificationRate) || nextProps.showType != this.props.showType;
    }

    componentDidUpdate() {
        const myChart = this.myChart = echarts.init(this.refs.container);
        const {qualificationRate,showType,animation,queryType} =this.props;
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
        let series = [],xAxis = [], yAxisGreen = [], yAxisYellow = [], yAxisRed = [], yAxisFuchsia = [], yAxisGray = [],
        yMinValue = 0, yMaxValue = null, legend = [],isGreen = false, isGray = false, isRed = false, isFuchsia = false,isYellow =false,
        greenName = null,yellowName = null,redName = null,fuchsiaName = null;
        function setRate(rate,isQueryByPeriod){
            let greenData = 0, yellowData = 0, redData = 0,fuchsiaData = 0, grayData = 0, total = 0;
            let undeterminedPointsCount = 0,trendPointsCount = 0,specPointsCount = 0,rejectPointsCount = 0,outOfRejectPointsCount =0;
            if(isQueryByPeriod){
                    undeterminedPointsCount = rate.undeterminedPointsCount;
                    trendPointsCount = rate.trendPointsCount;
                    specPointsCount = rate.specPointsCount;
                    rejectPointsCount = rate.rejectPointsCount;
                    outOfRejectPointsCount = rate.outOfRejectPointsCount;
                }
                else{
                    undeterminedPointsCount = rate.value.undeterminedPointsCount;
                    trendPointsCount = rate.value.trendPointsCount;
                    specPointsCount = rate.value.specPointsCount;
                    rejectPointsCount = rate.value.rejectPointsCount;
                    outOfRejectPointsCount = rate.value.outOfRejectPointsCount;
                }
            if(isUndeterminedSelected){
                grayData = undeterminedPointsCount;
                legend.push('Undetermined');
                isGray = true;
            }
            if(!isTrendSelected && !isRejectSelected){
                isGreen = true;
                isRed = true;
                greenName = '≤Spec';
                redName = '>Spec';
                
                greenData = specPointsCount;
                legend.push(greenName);
                redData = rejectPointsCount +outOfRejectPointsCount - specPointsCount;
                legend.push(redName);
            }
            else if(isTrendSelected && !isRejectSelected){
                isGreen = true;
                isYellow = true;
                isRed = true;
                greenName = '≤Trend';
                yellowName = 'Trend~Spec';
                redName = '>Spec';
                greenData = trendPointsCount;
                legend.push(greenName);
                yellowData = specPointsCount - trendPointsCount;
                legend.push(yellowName);
                redData = rejectPointsCount +outOfRejectPointsCount - specPointsCount;
                legend.push(redName);
            }
            else if(!isTrendSelected && isRejectSelected){
                isGreen = true;
                isRed = true;
                isFuchsia = true;
                greenName = '≤Spec';
                redName = 'Spec~Reject';
                fuchsiaName = '>Reject';
                greenData = specPointsCount;
                legend.push(greenName);
                redData = rejectPointsCount - specPointsCount;
                legend.push(redName);
                fuchsiaData = outOfRejectPointsCount;
                legend.push(fuchsiaName);
            }
            else if(isTrendSelected && isRejectSelected){
                isGreen = true;
                isYellow = true;
                isRed = true;
                isFuchsia = true;
                greenName = '≤Trend';
                yellowName = 'Trend~Spec';
                redName = 'Spec~Reject';
                fuchsiaName = '>Reject';
                greenData = trendPointsCount;
                legend.push(greenName);
                yellowData = specPointsCount - trendPointsCount;
                legend.push(yellowName);
                redData = rejectPointsCount - specPointsCount;
                legend.push(redName); 
                fuchsiaData = outOfRejectPointsCount;
                legend.push(fuchsiaName);
            }
            if (showType == 'number') {
                yAxisGreen.push(greenData);
                yAxisYellow.push(yellowData);
                yAxisRed.push(redData);
                yAxisFuchsia.push(fuchsiaData);
                yAxisGray.push(grayData);
            } else {
                yMinValue = 0;
                yMaxValue = 100;
                total = (greenData + yellowData + redData + fuchsiaData + grayData);
                yAxisGreen.push({
                    value: (greenData * 100 / total).toFixed(2)
                });
                yAxisYellow.push({
                    value: (yellowData * 100 / total).toFixed(2)
                });
                yAxisRed.push({
                    value: (redData * 100 / total).toFixed(2)
                });
                yAxisFuchsia.push({
                    value: (fuchsiaData * 100 / total).toFixed(2)
                });
                yAxisGray.push({
                    value: (grayData * 100 / total).toFixed(2)
                });
            }
        }
        if (qualificationRateReportBySample) {
            qualificationRateReportBySample.forEach(rate=> {
                setRate(rate,false);
                const sample = rate.value.sample;
                let xAxisLabel = null;
                if(sample){
                    const time = sample.measuredAt;
                    xAxisLabel = sample.code + ' / ' + time.substring(0,10) + ' '+ time.substring(11,19);
                }
                xAxis.push(xAxisLabel);
            });
        }
        else if (qualificationRateReportByRegion) {
            qualificationRateReportByRegion.forEach(rate=> {
                setRate(rate,false);
                const region = rate.value.region;
                let name = null;
                if(region){
                    name = region.name;
                }
                else{
                    name = "总体";
                }
                xAxis.push(name);
            });
        } else if (qualificationRateReportByPeriod) {
            qualificationRateReportByPeriod.forEach(rate=> {
                setRate(rate,true);
                xAxis.push(rate.formattedBeginTime);
            });
        }
        if (isGreen) {
            const greenObj = {
                key: 1,
                name: greenName,
                type: 'bar',
                stack: 'report',
                data: yAxisGreen,
                itemStyle: {
                    normal: {
                        color: webtop.getGreenColor(),
                    }
                }
            };
            series.push(greenObj);
        }
        if (isYellow) {
            const yellowObj = {
                key: 2,
                name: yellowName,
                type: 'bar',
                stack: 'report',
                data: yAxisYellow,
                itemStyle: {
                    normal: {
                        color: webtop.getYellowColor(),
                    }
                }
            };
            series.push(yellowObj);
        }
        if (isRed) {
            const redObj = {
                key: 3,
                name: redName,
                type: 'bar',
                stack: 'report',
                data: yAxisRed,
                itemStyle: {
                    normal: {
                        color: webtop.getRedColor(),
                    }
                }
            };
            series.push(redObj);
        }
        if (isFuchsia) {
            const fuchsiaObj = {
                key: 4,
                name: fuchsiaName,
                type: 'bar',
                stack: 'report',
                data: yAxisFuchsia,
                itemStyle: {
                    normal: {
                        color: webtop.getFuchsiaColor(),
                    }
                }
            };
            series.push(fuchsiaObj);
        }
        if (isUndeterminedSelected) {
            const grayObj = {
                key: 5,
                name: 'Undetermined',
                type: 'bar',
                stack: 'report',
                data: yAxisGray,
                itemStyle: {
                    normal: {
                        color: webtop.getGrayColor(),
                    }
                }
            };
            series.push(grayObj);
        }
        let isShowXLabel = true;
        if(queryType == 'sample'){
            isShowXLabel = false;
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
                selectedMode: false,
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
                    show: isShowXLabel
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
            series: series
        };
        myChart.setOption(option);
    }
}
module.exports = QualificationRateReportChart;