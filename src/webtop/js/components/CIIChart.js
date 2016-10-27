/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';

class CIIChart extends Component {
    render() {
        const {style} = this.props;
        let divStyle = {
            height: 'calc(100vh - 310px)',
            minHeight: 200
        };
        if(style){
            divStyle = style;
        }
        return <div ref="container" style={divStyle}></div>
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
        return (nextProps.ciiStatistics != this.props.ciiStatistics && nextProps.ciiStatistics != undefined) || nextProps.targetLineValue != this.props.targetLineValue;
    }

    componentDidUpdate() {
        const myChart = this.myChart = echarts.init(this.refs.container);
        const {ciiStatistics, targetLineValue, lang, getClickedStatisticBeginTime,animation} =this.props;
        if (!ciiStatistics) {
            return;
        }
        let xAxis = [], yAxis = [], targetLineYAxis = [];
        ciiStatistics.forEach(ciiStatistic=> {
            let date = ciiStatistic.beginTime.substring(0,10) + ' ' + ciiStatistic.beginTime.substring(11,19);
            xAxis.push(date);
            let ciiValue =  0;
            if (ciiStatistic.value) {
                ciiValue = ciiStatistic.value.toFixed(2);
            }
            let colorVal = webtop.getGreenColor();
            if(ciiValue>targetLineValue){
                colorVal = webtop.getRedColor();
            }
            yAxis.push({value: ciiValue, itemStyle: {normal: {color: colorVal}}});
            targetLineYAxis.push(targetLineValue);
        });

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                data: [],
                orient: 'vertical',
                left: 'right',
                selectedMode: false,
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
                    data: xAxis,
                    boundaryGap: ['5%', '5%'],
                }
            ],
            yAxis: [
                {
                    type: 'value',
                    boundaryGap: ['5%', '5%'],
                }
            ],
            series: [
                {
                    name: "CII",
                    type: 'line',
                    stack: 'chart',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol:true,
                    itemStyle: {normal: {color: webtop.getGrayColor(),lineStyle:{width:1}}},
                    data: yAxis,
                },
                {
                    name: lang.targetLine,
                    type: 'line',
                    symbol: 'none',
                    itemStyle: {normal: {color: webtop.getRedColor(),lineStyle:{width:1}}},
                    stack: 'targeLine',
                    data: targetLineYAxis,
                },
            ]
        };

        myChart.setOption(option);
        myChart.on('click', function (params) {
            getClickedStatisticBeginTime(params)
        });
    }

}
module.exports = CIIChart;