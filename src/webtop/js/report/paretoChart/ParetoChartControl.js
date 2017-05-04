/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as paretoApi from '../../apis/paretoApi';
import echarts, {line, bar} from 'echarts';

function integratedParetoChartData(component) {
    const {config} = component;
    const {style,partId,sampleSet,baseLineSet,displayLine,orderByDesc} = config || {};
    const initStyle = {
        width: 600,
        height: 200
    };
    const initSampleSet = {
        timeFrom: '',
        timeTo: '',
        codes: '',
        limit: ''
    };
    const initBaseLineSet = {
        statType: 'Average',
        avgLine:0.2,
        rangeLine: 0.2,
        sigmaLine: 0.2,
        sixSigmaLine: 1.33,
        cpLine: 3,
        cpkLine: 3,
        specLine: 0
    };
    const paretoChartConfig = {
        style: style ? Object.assign({},initStyle,style) : initStyle,
        partId: partId || '',
        sampleSet: sampleSet ? Object.assign({},initSampleSet,sampleSet) : initSampleSet,
        baseLineSet: baseLineSet ? Object.assign({},initBaseLineSet,baseLineSet) : initBaseLineSet,
        displayLine: displayLine || 5,
        orderByDesc: orderByDesc === undefined ? true : orderByDesc,
    };
    return Object.assign({},component,{config: paretoChartConfig});
}

class ParetoChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            paretoItems: null
        };
    }

    render(){
        const {component,zIndex,componentState} = this.props;
        const {config} = integratedParetoChartData(component);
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
                <div ref="paretoChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.paretoChart = echarts.init(this.refs.paretoChart);
        const {component,index,componentState,onInitSet} = this.props;
        if(componentState != 'view'){
            const data = integratedParetoChartData(component);
            onInitSet && onInitSet(data,index);
        }
        this.getParetoChartData();
    }

    componentDidUpdate(nextProps,nextState){
        const paretoChart = this.paretoChart;
        const {config} = this.props.component || {};
        const {partId,sampleSet,orderByDesc,displayLine,baseLineSet} = config || {};
        const {paretoItems} = this.state;
        const nextConfig = nextProps.component && nextProps.component.config;
        const isUpdateData = nextConfig.partId != partId || !objectUtility.isEqualObj(nextConfig.sampleSet,sampleSet) ||
            nextConfig.orderByDesc != orderByDesc || !objectUtility.isEqualObj(nextConfig.baseLineSet,baseLineSet) ||
            nextConfig.displayLine != displayLine;
        const isUpdateChart = paretoItems != nextState.paretoItems;
        if(isUpdateData){
            this.getParetoChartData();
        }
        if(isUpdateChart){
            this.setParetoChart();
        }
        paretoChart && paretoChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,component,index} = this.props;
        const data = integratedParetoChartData(component);
        onSet && onSet(data,index);
    }

    setParetoChart(){
        const {lang,component} = this.props;
        const {config} = component || {};
        const chartSet = config ? Object.assign({},config,{lang}) : {lang};
        const {paretoItems} = this.state;
        const option = chartUtility.setParetoChart(paretoItems,chartSet);
        const paretoChart = this.paretoChart;
        paretoChart && paretoChart.setOption(option);
    }

    getParetoChartData(){
        const options = this.setRequestAgs();
        if(!options){
            return null;
        }
        paretoApi.getParetoReport(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    paretoItems: body.paretoItems,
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
        const {partId,sampleSet,orderByDesc,displayLine,baseLineSet} = config || {};
        const {timeFrom,timeTo,codes,limit} = sampleSet || {};
        const {statType,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = baseLineSet || {};
        let options = null;
        if(partId && statType){
            options = {
                modelId: partId,
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                orderByDesc: orderByDesc,
                displayLine: displayLine,
                statType: statType,
                avgLine: avgLine,
                rangeLine: rangeLine,
                sigmaLine: sigmaLine,
                sixSigmaLine: sixSigmaLine,
                cpLine: cpLine,
                cpkLine: cpkLine,
                specLine: specLine
            };
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: ParetoChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});