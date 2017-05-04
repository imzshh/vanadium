/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';

function integratedDimensionChartData(component) {
    const {componentConfig} = component;
    const {top,left,width,height,dimensionId,sampleSet,statisticParams,chartType,isShowNullValue} = componentConfig || {};
    const initSampleSet = {
        timeFrom: '',
        timeTo: '',
        codes: '',
        limit: ''
    };
    const dimensionChartConfig = {
        top,
        left,
        width,
        height,
        dimensionId: dimensionId || '',
        sampleSet: sampleSet ? Object.assign({},initSampleSet,sampleSet) : initSampleSet,
        statisticParams: statisticParams || [],
        chartType: chartType || 'line',
        isShowNullValue: isShowNullValue === undefined ? false : isShowNullValue
    };
    return Object.assign({},component,{componentConfig: dimensionChartConfig});
}

class DimensionChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            metrics: null
        }
    }

    render(){
        const {component,zIndex} = this.props;
        const {metrics} = this.state;
        const {componentConfig} = integratedDimensionChartData(component);
        const {controlType,top,left} = componentConfig || {};
        let defaultStyle = {position: 'absolute',top,left};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const {dimensions} = metrics || {};
        let dimensionName = '';
        let rangeValue = '-';
        let meanValue = '-';
        if(dimensions){
            const {statistic,code,name} = dimensions[0] || {};
            const {range,average} = statistic || {};
            dimensionName = code || name;
            rangeValue = range ? range.toFixed(2) : '-';
            meanValue = average ? average.toFixed(2) : '-';
        }
        if(controlType != 'two'){
            return (
                <ul className="v-dimension-control-two" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <li>{dimensionName}</li>
                    <li>
                        <ul className="v-dimension-control-header">
                            <li>Range:{rangeValue}</li>
                            <li>Mean:{meanValue}</li>
                        </ul>
                    </li>
                    <li>
                        <div ref="dimensionChart" className="v-report-chart"/>
                    </li>
                </ul>
            )
        }
        return (
            <ul className="v-dimension-control" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <li>
                    <ul className="v-dimension-control-header">
                        <li>-1.50</li>
                        <li>AV:23.50</li>
                        <li>1.50</li>
                    </ul>
                </li>
                <li>
                    <div ref="dimensionChart" className="v-report-chart"/>
                </li>
                <li>asdjahsdjah</li>
                <li>
                    <ul className="v-dimension-control-footer">
                        <li>CP</li>
                        <li>6σ</li>
                        <li>LST</li>
                        <li>ACC</li>
                    </ul>
                </li>
                <li>
                    <ul className="v-dimension-control-footer">
                        <li>5.32</li>
                        <li>7.4</li>
                        <li>6.45</li>
                        <li>3.33</li>
                    </ul>
                </li>
            </ul>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.dimensionChart);
        const {component,index,componentState,onInitSet} = this.props;
        if(componentState != 'view'){
            const data = integratedDimensionChartData(component);
            onInitSet && onInitSet(data,index);
        }
        this.listMetricsRequest();
    }

    componentDidUpdate(nextProps,nextState){
        let myChart = this.myChart;
        const {componentConfig} = this.props.component || {};
        const {dimensionId,sampleSet,chartType,isShowNullValue} = componentConfig || {};
        const {metrics} = this.state;
        const nextConfig = nextProps.component && nextProps.component.componentConfig;
        const isUpdateData = nextConfig.dimensionId != dimensionId || !objectUtility.isEqualObj(nextConfig.sampleSet,sampleSet);
        const isUpdateChart = nextConfig.chartType != chartType ||
            nextConfig.isShowNullValue != isShowNullValue || metrics != nextState.metrics;
        if(isUpdateData){
            this.listMetricsRequest();
        }
        if(isUpdateChart){
            this.setDimensionChart();
        }
        myChart && myChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,component,index} = this.props;
        const data = integratedDimensionChartData(component);
        onSet && onSet(data,index);
    }

    setDimensionChart(){
        const {lang,component} = this.props;
        const {componentConfig} = component || {};
        const chartSet = componentConfig ? Object.assign({},componentConfig,{lang}) : {lang};
        const {metrics} = this.state;
        const option = chartUtility.setMetricChart(metrics,chartSet);
        let myChart = this.myChart;
        if(myChart){
            // option.xAxis.show = true;
            // option.xAxis.axisLabel = {
            //     rotate: 90,
            //         interval: 0,
            //         textStyle: {
            //         fontSize: 2
            //     }
            // };
            myChart.setOption(option);
        }
    }

    listMetricsRequest(){
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        metricSetApi.getDimensionMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    metrics: body.metricSet
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }

    setRequestArgs(){
        const {componentConfig} = this.props.component || {};
        const {dimensionId,sampleSet} = componentConfig || {};
        const {timeFrom,timeTo,codes,limit} = sampleSet || {};
        let options = null;
        if(dimensionId){
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                dimensionIds: [parseInt(dimensionId,10)],
                includeDimensionStatistic: true
            };
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: DimensionChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
