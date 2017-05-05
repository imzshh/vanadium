/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as ciiApi from '../../apis/ciiApi';
import echarts, {line, bar} from 'echarts';

function integratedCiiChartData(component) {
    const {componentConfig} = component;
    const {top,left,width,height,partId,statisticPeriodType,timeFrom,timeTo,targetLineValue} = componentConfig || {};
    const ciiChartConfig = {
        top: top,
        left: left,
        width: width || 600,
        height: height || 200,
        partId: partId || '',
        statisticPeriodType: statisticPeriodType || 1,
        timeFrom: timeFrom || '',
        timeTo: timeTo || '',
        targetLineValue: targetLineValue || 3,
    };
    return Object.assign({},component,{componentConfig: ciiChartConfig});
}

class CIIChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            ciiStatistics: null
        };
    }

    render(){
        const {component,zIndex,componentState} = this.props;
        const {componentConfig} = integratedCiiChartData(component);
        const {top,left,width,height} = componentConfig || {};
        let defaultStyle = {
            position: 'absolute',
            top: top,
            left: left,
            width: width,
            height: height
        };
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="ciiChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.ciiChart = echarts.init(this.refs.ciiChart);
        const {component,index,componentState,onInitSet} = this.props;
        if(componentState != 'view'){
            const data = integratedCiiChartData(component);
            onInitSet && onInitSet(data,index);
        }
        this.getCIIChartData();
    }

    componentDidUpdate(nextProps,nextState){
        const ciiChart = this.ciiChart;
        const {componentConfig} = this.props.component || {};
        const {partId,timeFrom,timeTo,statisticPeriodType,targetLineValue} = componentConfig || {};
        const {ciiStatistics} = this.state;
        const nextConfig = nextProps.component && nextProps.component.componentConfig;
        const isUpdateData = nextConfig.partId != partId || nextConfig.timeFrom != timeFrom ||
            nextConfig.timeTo != timeTo || nextConfig.statisticPeriodType != statisticPeriodType;
        const isUpdateChart = ciiStatistics != nextState.ciiStatistics ||
            nextConfig.targetLineValue != targetLineValue;
        if(isUpdateData){
            this.getCIIChartData();
        }
        if(isUpdateChart){
            this.setCIIChart();
        }
        ciiChart && ciiChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,index,component} = this.props;
        const data = integratedCiiChartData(component);
        onSet && onSet(data,index);
    }

    setCIIChart(){
        const {lang,component} = this.props;
        const {componentConfig} = component || {};
        const chartSet = componentConfig ? Object.assign({},componentConfig,{lang}) : {lang};
        const {ciiStatistics} = this.state;
        const option = chartUtility.setCIIChart(ciiStatistics,chartSet);
        const ciiChart = this.ciiChart;
        ciiChart && ciiChart.setOption(option);
    }

    getCIIChartData(){
        const options = this.setRequestAgs();
        if(!options){
            return null;
        }
        ciiApi.getCiiReport(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    ciiStatistics: body.statistics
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
        const {partId,timeFrom,timeTo,statisticPeriodType} = componentConfig || {};
        let options = null;
        if(partId && timeFrom && timeTo){
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                statisticPeriodType: statisticPeriodType,
                modelId: partId
            };
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: CIIChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
