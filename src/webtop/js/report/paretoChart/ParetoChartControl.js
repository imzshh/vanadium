/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as paretoApi from '../../apis/paretoApi';
import echarts, {line, bar} from 'echarts';

class ParetoChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            paretoItems: null
        };
        this.initParetoStyle = {
            width: 600,
            height: 200
        }
    }

    render(){
        const {params,zIndex} = this.props;
        const {style} = params || {};
        const {width,height} = this.initParetoStyle;
        let defaultStyle = {width,height};
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,style,{zIndex: zIndex});
        }
        return (
            <div className="v-cursor-move" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="paretoChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.paretoChart = echarts.init(this.refs.paretoChart);
        this.getParetoChartData();
        this.setParetoChart();
    }

    componentDidUpdate(nextProps,nextState){
        const paretoChart = this.paretoChart;
        const {partId,sampleSet,orderByDesc,displayLine,baseLineSet} = this.props.params || {};
        const {paretoItems} = this.state;
        const nextParams = nextProps.params || {};
        const isUpdateData = nextParams.partId != partId || nextParams.sampleSet != sampleSet ||
            nextParams.orderByDesc != orderByDesc || nextParams.baseLineSet != baseLineSet ||
            nextParams.displayLine != displayLine;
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
        const {onSet,params} = this.props;
        const {style} = params || {};
        let initStyle = this.initParetoStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }

    setParetoChart(){
        const {lang,params} = this.props;
        const chartSet = params ? Object.assign({},params,{lang}) : {lang};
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
        const {partId,sampleSet,orderByDesc,displayLine,baseLineSet} = this.props.params;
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