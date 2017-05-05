/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as controlChartApi from '../../apis/controlChartApi';
import echarts, {line, bar} from 'echarts';

function integratedControlChartData(component) {
    const {componentConfig} = component;
    const {top,left,width,height,dimensionId,sampleSet,controlChartModes,subGroupCapacity} = componentConfig || {};
    const initSampleSet = {
        timeFrom: '',
        timeTo: '',
        codes: '',
        limit: ''
    };
    const controlChartConfig = {
        top,
        left,
        width: width || 600,
        height: height || 400,
        dimensionId: dimensionId || '',
        sampleSet: sampleSet ? Object.assign({},initSampleSet,sampleSet) : initSampleSet,
        subGroupCapacity: subGroupCapacity || 5,
        controlChartModes: controlChartModes || 'Average-Range',
    };
    return Object.assign({},component,{componentConfig: controlChartConfig});
}

class ControlChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            controlCharts: null
        };
    }

    render(){
        const {component,zIndex,componentState} = this.props;
        const {componentConfig} = integratedControlChartData(component);
        const {top,left,width,height} = componentConfig || {};
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="controlChartTop" className="v-report-control-chart"/>
                <div ref="controlChartBottom" className="v-report-control-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.topChart = echarts.init(this.refs.controlChartTop);
        this.bottomChart = echarts.init(this.refs.controlChartBottom);
        const {component,index,componentState,onInitSet} = this.props;
        if(componentState != 'view'){
            const data = integratedControlChartData(component);
            onInitSet && onInitSet(data,index);
        }
        this.getControlChartsData();
    }

    componentDidUpdate(nextProps,nextState){
        const topChart = this.topChart;
        const bottomChart = this.bottomChart;
        const {componentConfig} = this.props.component || {};
        const {dimensionId,sampleSet} = componentConfig || {};
        const {controlCharts} = this.state;
        const nextConfig = nextProps.component && nextProps.component.componentConfig;
        const isUpdateData = nextConfig.dimensionId != dimensionId || !objectUtility.isEqualObj(nextConfig.sampleSet,sampleSet);
        const isUpdateChart = controlCharts != nextState.controlCharts;
        if(isUpdateData){
            this.getControlChartsData();
        }
        if(isUpdateChart){
            this.setControlChart();
        }
        topChart && topChart.resize();
        bottomChart && bottomChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,component,index} = this.props;
        const data = integratedControlChartData(component);
        onSet && onSet(data,index);
    }

    setControlChart(){
        const {lang,component} = this.props;
        const {componentConfig} = component || {};
        const chartSet = componentConfig ? Object.assign({},componentConfig,{lang}) : {lang};
        const {controlCharts} = this.state;
        const {topOption,bottomOption} = chartUtility.setControlChart(controlCharts,chartSet);
        const topChart = this.topChart;
        const bottomChart = this.bottomChart;
        topChart && topChart.setOption(topOption);
        bottomChart && bottomChart.setOption(bottomOption);
    }

    getControlChartsData(){
        const options = this.setRequestAgs();
        if(!options){
            return null;
        }
        controlChartApi.getControlChartsData(options).then(({response,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    controlCharts: body.controlCharts
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }

    setRequestAgs(){
        const {componentConfig} = this.props.component || {};
        const {dimensionId,sampleSet,controlChartModes,subGroupCapacity} = componentConfig || {};
        const {limit,timeFrom,timeTo,codes} = sampleSet || {};
        let options = null;
        if(dimensionId && sampleSet){
            options = {
                limit: limit,
                measuredAtFrom: timeFrom,
                measuredAtTo: timeTo,
                codes: codes,
                controlChartModes: controlChartModes,
                subGroupCapacity: subGroupCapacity,
                dimensionId: dimensionId
            };
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: ControlChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
