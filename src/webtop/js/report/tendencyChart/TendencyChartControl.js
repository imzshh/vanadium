/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';

function integratedTendencyChartData(component) {
    const {componentConfig} = component;
    const {top,left,width,height,dimensionId,sampleSet,chartType,valueType,isShowNullValue} = componentConfig || {};
    const initSampleSet = {
        timeFrom: '',
        timeTo: '',
        codes: '',
        limit: ''
    };
    const tendencyChartConfig = {
        top,
        left,
        width: width || 600,
        height: height || 200,
        dimensionId: dimensionId || '',
        chartType: chartType || 'line',
        valueType: valueType || 'deviation',
        isShowNullValue: isShowNullValue === undefined ? false : isShowNullValue,
        sampleSet: sampleSet ? Object.assign({},initSampleSet,sampleSet) : initSampleSet
    };
    return Object.assign({},component,{componentConfig: tendencyChartConfig});
}

class TendencyChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            tendencyMetrics: null
        };
    }

    render(){
        const {component,zIndex,componentState} = this.props;
        const {componentConfig} = integratedTendencyChartData(component);
        const {top,left,width,height} = componentConfig || {};
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="tendencyChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.tendencyChart);
        const {component,onInitSet,index,componentState} = this.props;
        if(componentState != 'view'){
            const textData = integratedTendencyChartData(component);
            onInitSet && onInitSet(textData,index);
        }
        this.listMetricsRequest();
    }

    componentDidUpdate(nextProps,nextState){
        let myChart = this.myChart;
        const {componentConfig} = this.props.component || {};
        const {dimensionId,sampleSet,chartType,valueType,isShowNullValue} = componentConfig || {};
        const {tendencyMetrics} = this.state;
        const nextConfig = nextProps.component && nextProps.component.componentConfig || {};
        const isUpdateData = nextConfig.dimensionId != dimensionId || !objectUtility.isEqualObj(nextConfig.sampleSet,sampleSet);
        const isUpdateChart = nextConfig.chartType != chartType || nextConfig.valueType != valueType ||
            nextConfig.isShowNullValue != isShowNullValue || tendencyMetrics != nextState.tendencyMetrics;
        if(isUpdateData){
            this.listMetricsRequest();
        }
        if(isUpdateChart){
            this.setTendencyChart();
        }
        myChart && myChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,component,index} = this.props;
        const data = integratedTendencyChartData(component);
        onSet && onSet(data,index);
    }

    setTendencyChart(){
        const {lang,component} = this.props;
        const {componentConfig} = component || {};
        const chartSet = componentConfig ? Object.assign({},componentConfig,{lang}) : {lang};
        const {tendencyMetrics} = this.state;
        const option = chartUtility.setMetricChart(tendencyMetrics,chartSet);
        let myChart = this.myChart;
        if(myChart){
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
                    tendencyMetrics: body.metricSet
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
    component: TendencyChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});