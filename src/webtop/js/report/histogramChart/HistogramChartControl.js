/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as histogramApi from  '../../apis/histogramApi';
import echarts, {line, bar} from 'echarts';

class HistogramChartControl extends Component {

    constructor(props) {
        super(props);
        this.state = {
            histogramData: null
        };
        this.initHistogramStyle = {
            width: 600,
            height: 200
        };
    }

    render() {
        const {params, zIndex} = this.props;
        const {style} = params || {};
        const {width,height} = this.initHistogramStyle;
        let defaultStyle = {width,height};
        if (style) {
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        return (
            <div className="v-cursor-move" style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="histogramChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.histogramChart);
        this.getHistogramData();
        this.setHistogramChart();
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {dimensionId,sampleSet} = this.props.params || {};
        const {histogramData} = this.state;
        const nextParams = nextProps.params || {};
        const isUpdateData = nextParams.dimensionId != dimensionId || nextParams.sampleSet != sampleSet;
        const isUpdateChart = histogramData != nextState.histogramData;
        if(isUpdateData){
            this.getHistogramData();
        }
        if(isUpdateChart){
            this.setHistogramChart();
        }
        myChart && myChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent() {
        const {onSet, params} = this.props;
        const {style} = params || {};
        let initStyle = this.initHistogramStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }

    setHistogramChart() {
        const {lang,params} = this.props;
        const chartSet = params ? Object.assign({},params,{lang}) : {lang};
        const {histogramData} = this.state;
        const option = chartUtility.setHistogramChart(histogramData,chartSet);
        let myChart = this.myChart;
        if (myChart) {
            myChart.setOption(option);
        }
    }

    getHistogramData() {
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        histogramApi.getHistogramData(options).then(({response, body}) => {
            if (this.isMountedFlag) {
                this.setState({
                    histogramData: body.histogram
                });
            }
        }).catch(err => {
            if (this.isMountedFlag) {
                this.props.setError(err);
            }
        });
    }

    setRequestArgs() {
        const {dimensionId, sampleSet} = this.props.params;
        const {timeFrom, timeTo, codes, limit} = sampleSet || {};
        let options = null;
        if (dimensionId) {
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                dimensionId: parseInt(dimensionId, 10),
            };
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: HistogramChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});