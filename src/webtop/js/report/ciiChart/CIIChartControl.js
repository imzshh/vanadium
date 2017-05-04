/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as ciiApi from '../../apis/ciiApi';
import echarts, {line, bar} from 'echarts';

function integratedCiiChartData(component) {
    const {config} = component;
    const {style,partId,statisticPeriodType,timeFrom,timeTo,targetLineValue} = config || {};
    const initStyle = {
        width: 600,
        height: 200
    };
    const ciiChartConfig = {
        style: style ? Object.assign({},initStyle,style) : initStyle,
        partId: partId || '',
        statisticPeriodType: statisticPeriodType || 1,
        timeFrom: timeFrom || '',
        timeTo: timeTo || '',
        targetLineValue: targetLineValue || 3,
    };
    return Object.assign({},component,{config: ciiChartConfig});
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
        const {config} = integratedCiiChartData(component);
        let defaultStyle = {width:600,height:200};
        if(config && config.style){
            defaultStyle = Object.assign(defaultStyle,config.style);
        }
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
        const {config} = this.props.component || {};
        const {partId,timeFrom,timeTo,statisticPeriodType,targetLineValue} = config || {};
        const {ciiStatistics} = this.state;
        const nextConfig = nextProps.component && nextProps.component.config;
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
        const {config} = component || {};
        const chartSet = config ? Object.assign({},config,{lang}) : {lang};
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
        const {config} = this.props.component || {};
        const {partId,timeFrom,timeTo,statisticPeriodType} = config || {};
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
