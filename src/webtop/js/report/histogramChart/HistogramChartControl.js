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
    const {config} = component;
    const {style,dimensionId,sampleSet} = config || {};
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
    const histogramChartConfig = {
        style: style ? Object.assign({},initStyle,style) : initStyle,
        dimensionId: dimensionId || '',
        sampleSet: sampleSet ? Object.assign({},initSampleSet,sampleSet) : initSampleSet
    };
    return Object.assign({},component,{config: histogramChartConfig});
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
        const {config} = integratedHistogramChartData(component);
        let defaultStyle = {width:600,height:200};
        if (config && config.style) {
            defaultStyle = Object.assign(defaultStyle,config.style);
        }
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
        const {config} = this.props.component || {};
        const {dimensionId,sampleSet} = config || {};
        const {histogramData} = this.state;
        const nextConfig = nextProps.component && nextProps.component.config;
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
        const {config} = component || {};
        const chartSet = config ? Object.assign({},config,{lang}) : {lang};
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
        const {config} = this.props.component || {};
        const {dimensionId, sampleSet} = config;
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