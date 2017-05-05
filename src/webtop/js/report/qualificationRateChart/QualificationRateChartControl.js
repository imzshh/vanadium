/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as qualificationRateApi from  '../../apis/qualificationRateApi';
import echarts, {line, bar} from 'echarts';

function integratedQualificationRateChartData(component) {
    const {componentConfig} = component;
    const {top,left,width,height,partId,sampleSet,productionTrend,showFormatter} = componentConfig || {};
    const initSampleSet = {
        timeFrom: '',
        timeTo: '',
        codes: '',
        limit: ''
    };
    const initProductionTrend = {
        isTrendSelected: true,
        isSpecSelected: true,
        isRejectSelected: true,
        isUndeterminedSelected: false,
    };
    const qualificationRateChartConfig = {
        top,
        left,
        width: width || 600,
        height: height || 200,
        partId: partId || '',
        sampleSet: sampleSet ? Object.assign({},initSampleSet,sampleSet) : initSampleSet,
        productionTrend: productionTrend ? Object.assign({},initProductionTrend,productionTrend) : initProductionTrend,
        showFormatter: showFormatter || 'percentage',
    };
    return Object.assign({},component,{componentConfig: qualificationRateChartConfig});
}

class QualificationRateChartControl extends Component {

    constructor(props) {
        super(props);
        this.state = {
            qualityStatistics: null
        };
    }

    render() {
        const {component, zIndex,componentState} = this.props;
        const {componentConfig} = integratedQualificationRateChartData(component);
        const {top,left,width,height} = componentConfig || {};
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="qualificationRateChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.qualificationRateChart);
        const {component,index,componentState,onInitSet} = this.props;
        if(componentState != 'view'){
            const data = integratedQualificationRateChartData(component);
            onInitSet && onInitSet(data,index);
        }
        this.getQualificationRateChartData();
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {componentConfig} = this.props.component || {};
        const {partId,sampleSet,timeSet,productionTrend} = componentConfig || {};
        const {qualityStatistics} = this.state;
        const nextConfig = nextProps.component && nextProps.component.config;
        const isUpdateData = nextConfig.partId != partId || !objectUtility.isEqualObj(nextConfig.sampleSet,sampleSet) ||
            nextConfig.timeSet != timeSet || !objectUtility.isEqualObj(nextConfig.productionTrend,productionTrend);
        const isUpdateChart = qualityStatistics != nextState.qualityStatistics;
        if(isUpdateData){
            this.getQualificationRateChartData();
        }
        if(isUpdateChart){
            this.setQualificationRateChart();
        }
        myChart && myChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent() {
        const {onSet,component,index} = this.props;
        const data = integratedQualificationRateChartData(component);
        onSet && onSet(data,index);
    }

    setQualificationRateChart() {
        const {lang,component} = this.props;
        const {componentConfig} = component || {};
        const chartSet = componentConfig ? Object.assign({},componentConfig,{lang}) : {lang};
        const {qualityStatistics} = this.state;
        const option = chartUtility.setQualificationRateChart(qualityStatistics,chartSet);
        let myChart = this.myChart;
        if (myChart) {
            myChart.setOption(option);
        }
    }

    getQualificationRateChartData() {
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        qualificationRateApi.getQualificationRate(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    qualityStatistics: body.qualityStatistics
                });
            }
        }).catch(err => {
            if(this.isMountedFlag) {
                this.props.setError(err);
            }
        })
    }

    setRequestArgs() {
        const {componentConfig} = this.props.component || {};
        const {partId,sampleSet,timeSet,productionTrend} = componentConfig || {};
        const {timeFrom,timeTo,codes,limit} = sampleSet || {};
        const {reportDurationType,beginTime,reportGroupType} = timeSet || {};
        const {isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected} = productionTrend || {};
        let options = null;
        if (partId && reportGroupType) {
            let periodDate = new Date();
            if(beginTime){
                periodDate = new Date(beginTime);
            }
            options = {
                modelId: partId,
                reportGroupType: reportGroupType,
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes,
                beginTime: periodDate,
                reportDurationType: reportDurationType,
                isTrendSelected: isTrendSelected,
                isSpecSelected: isSpecSelected,
                isRejectSelected: isRejectSelected,
                isUndeterminedSelected: isUndeterminedSelected
            };
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: QualificationRateChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});