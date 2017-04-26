/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as controlChartApi from '../../apis/controlChartApi';
import echarts, {line, bar} from 'echarts';

class ControlChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            controlCharts: null
        };
        this.initControlStyle = {
            width: 600,
            height: 600
        }
    }

    render(){
        const {params,zIndex} = this.props;
        const {style} = params || {};
        const {width,height} = this.initControlStyle;
        let defaultStyle = {width,height};
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,style,{zIndex: zIndex});
        }
        return (
            <div className="v-cursor-move" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="controlChartTop" className="v-report-control-chart"/>
                <div ref="controlChartBottom" className="v-report-control-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.topChart = echarts.init(this.refs.controlChartTop);
        this.bottomChart = echarts.init(this.refs.controlChartBottom);
        this.getControlChartsData();
        this.setControlChart();
    }

    componentDidUpdate(nextProps,nextState){
        const topChart = this.topChart;
        const bottomChart = this.bottomChart;
        const {dimensionId,sampleSet} = this.props.params || {};
        const {controlCharts} = this.state;
        const nextParams = nextProps.params || {};
        const isUpdateData = nextParams.dimensionId != dimensionId || nextParams.sampleSet != sampleSet;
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
        const {onSet,params} = this.props;
        const {style} = params || {};
        let initStyle = this.initControlStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }

    setControlChart(){
        const {lang,params} = this.props;
        const chartSet = params ? Object.assign({},params,{lang}) : {lang};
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
        const {dimensionId,sampleSet,controlChartModes,subGroupCapacity} = this.props.params;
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
