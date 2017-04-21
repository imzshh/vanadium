/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';

class TendencyChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            tendencyMetrics: null
        };
        this.initTendencyStyle = {
            width: 600,
            height: 200
        };
    }

    render(){
        const {params,zIndex} = this.props;
        const {style} = params || {};
        const {width,height} = this.initTendencyStyle;
        let divStyle = {
            width: width,
            height: height
        };
        if(style){
            divStyle = Object.assign(divStyle,style);
        }
        if(zIndex){
            divStyle = Object.assign(divStyle,{zIndex: zIndex});
        }
        return (
            <div className="v-cursor-move" style={divStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="tendencyChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.tendencyChart);
        this.listMetricsRequest();
        this.setTendencyChart();
    }

    componentDidUpdate(nextProps,nextState){
        let myChart = this.myChart;
        const {dimensionId,sampleSet,chartType,valueType,isShowNullValue} = this.props.params || {};
        const {tendencyMetrics} = this.state;
        const nextParams = nextProps.params || {};
        const isUpdateData = nextParams.dimensionId != dimensionId || nextParams.sampleSet != sampleSet;
        const isUpdateChart = nextParams.chartType != chartType || nextParams.valueType != valueType ||
            nextParams.isShowNullValue != isShowNullValue || tendencyMetrics != nextState.tendencyMetrics;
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
        const {onSet,params} = this.props;
        const {style} = params || {};
        let initStyle = this.initTendencyStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }

    setTendencyChart(){
        const {lang,params} = this.props;
        const chartSet = params ? Object.assign({},params,{lang}) : {lang};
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
        const {dimensionId,sampleSet} = this.props.params;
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