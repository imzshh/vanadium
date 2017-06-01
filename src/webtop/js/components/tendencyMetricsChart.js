/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as chartUtility from '../utilities/chartUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import echarts, {line, bar} from 'echarts';
import {Spin} from 'antd';

class TendencyMetricChart extends Component {
    render() {
        const {chartData,isSpin,lang,style} = this.props;
        // if(!chartData && isSpin){
        //     return (
        //         <div className='v-init-loading'>
        //             {lang.pleaseWaitLoadingData} <Spin />
        //         </div>
        //     )
        // }
        let containerStyle = {
            height: 'calc(100vh - 337px)',
            minHeight: 300
        };
        if(style){
            containerStyle = Object.assign({},containerStyle,style);
        }
        return <div ref="container" style={containerStyle} onClick={this.handleViewTendencyMetricChartClick.bind(this)}></div>
    }

    handleViewTendencyMetricChartClick(e){
        const {onClick} = this.props;
        if(onClick){
            onClick(e);
        }
    }

    componentDidMount(){
        this.setChart();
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

    componentDidUpdate(nextProps) {
        const {chartData,chartSet} = this.props;
        const {chartType,valueType,isShowNullValue} = chartSet || {};
        const nextChartSet = nextProps.chartSet || {};
        const isUpdateChart = nextProps.chartData != chartData
            || nextChartSet.chartType != chartType
            || nextChartSet.valueType != valueType
            || nextChartSet.isShowNullValue != isShowNullValue;
        if(isUpdateChart){
            this.setChart();
        }
    }

    setChart(){
        const {chartData,lang,chartSet,activities} = this.props;
        let chartParams = {lang,isShowActivities: true};
        if(chartSet){
            chartParams = Object.assign({},chartSet,{lang,isShowActivities: true});
        }
        const myChart = this.myChart = echarts.init(this.refs.container);
        const option = chartUtility.setMetricChart(chartData,chartParams,activities);
        myChart.setOption(option);
    }
}

export default reduxUtility.connectComponent({
    component: TendencyMetricChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});