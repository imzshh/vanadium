/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as ciiApi from '../../apis/ciiApi';
import echarts, {line, bar} from 'echarts';

class CIIChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            ciiStatistics: null
        };
        this.initCIIStyle = {
            width: 600,
            height: 200
        }
    }

    render(){
        const {params,zIndex} = this.props;
        const {style} = params || {};
        const {width,height} = this.initCIIStyle;
        let defaultStyle = {width,height};
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,style,{zIndex: zIndex});
        }
        return (
            <div className="v-cursor-move" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="ciiChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.ciiChart = echarts.init(this.refs.ciiChart);
        this.getCIIChartData();
        this.setCIIChart();
    }

    componentDidUpdate(nextProps,nextState){
        const ciiChart = this.ciiChart;
        const {partId,timeFrom,timeTo,statisticPeriodType,targetLineValue} = this.props.params || {};
        const {ciiStatistics} = this.state;
        const nextParams = nextProps.params || {};
        const isUpdateData = nextParams.partId != partId || nextParams.timeFrom != timeFrom ||
            nextParams.timeTo != timeTo || nextParams.statisticPeriodType != statisticPeriodType;
        const isUpdateChart = ciiStatistics != nextState.ciiStatistics ||
            nextParams.targetLineValue != targetLineValue;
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
        const {onSet,params} = this.props;
        const {style} = params || {};
        let initStyle = this.initCIIStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }

    setCIIChart(){
        const {lang,params} = this.props;
        const chartSet = params ? Object.assign({},params,{lang}) : {lang};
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
        const {partId,timeFrom,timeTo,statisticPeriodType,targetLineValue} = this.props.params;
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
