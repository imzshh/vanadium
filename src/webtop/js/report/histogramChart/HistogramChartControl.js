/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as histogramApi from  '../../apis/histogramApi';
import echarts, {line, bar} from 'echarts';

function integratedHistogramChartData(component) {
    const {componentConfig} = component;
    const {top,left,width,height,dimensionId,sampleSet} = componentConfig || {};
    const initSampleSet = {
        timeFrom: '',
        timeTo: '',
        codes: '',
        limit: ''
    };
    const histogramChartConfig = {
        top,
        left,
        width: width || 600,
        height: height || 200,
        dimensionId: dimensionId || '',
        sampleSet: sampleSet ? Object.assign({},initSampleSet,sampleSet) : initSampleSet
    };
    return Object.assign({},component,{componentConfig: histogramChartConfig});
}

class HistogramChartControl extends Component {

    constructor(props) {
        super(props);
        this.state = {
            histogramData: null
        };
    }

    render() {
        const {component, zIndex,componentState} = this.props;
        const {componentConfig} = integratedHistogramChartData(component);
        const {top,left,width,height} = componentConfig || {};
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="histogramChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.histogramChart);
        const {component,index,componentState,onInitSet} = this.props;
        if(componentState != 'view'){
            const data = integratedHistogramChartData(component);
            onInitSet && onInitSet(data,index);
        }
        this.getHistogramData();
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {componentConfig} = this.props.component || {};
        const {dimensionId,sampleSet} = componentConfig || {};
        const {histogramData} = this.state;
        const nextConfig = nextProps.component && nextProps.component.componentConfig;
        const isUpdateData = nextConfig.dimensionId != dimensionId || !objectUtility.isEqualObj(nextConfig.sampleSet,sampleSet);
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
        const {onSet,component,index} = this.props;
        const data = integratedHistogramChartData(component);
        onSet && onSet(data,index);
    }

    setHistogramChart() {
        const {lang,component} = this.props;
        const {componentConfig} = component || {};
        const chartSet = componentConfig ? Object.assign({},componentConfig,{lang}) : {lang};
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
        const {componentConfig} = this.props.component || {};
        const {dimensionId, sampleSet} = componentConfig || {};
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