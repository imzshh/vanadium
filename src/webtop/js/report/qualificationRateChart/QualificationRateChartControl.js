/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as qualificationRateApi from  '../../apis/qualificationRateApi';
import echarts, {line, bar} from 'echarts';

class QualificationRateChartControl extends Component {

    constructor(props) {
        super(props);
        this.state = {
            qualityStatistics: null
        };
        this.initQualificationRateChartStyle = {
            width: 600,
            height: 200
        };
    }

    render() {
        const {params, zIndex} = this.props;
        const {style} = params || {};
        const {width,height} = this.initQualificationRateChartStyle;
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
                <div ref="qualificationRateChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.qualificationRateChart);
        this.getQualificationRateChartData();
        this.setQualificationRateChart();
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {partId,sampleSet,timeSet,productionTrend} = this.props.params || {};
        const {qualityStatistics} = this.state;
        const nextParams = nextProps.params || {};
        const isUpdateData = nextParams.partId != partId || nextParams.sampleSet != sampleSet ||
            nextParams.timeSet != timeSet || nextParams.productionTrend != productionTrend;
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
        const {onSet, params} = this.props;
        const {style} = params || {};
        let initStyle = this.initQualificationRateChartStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }

    setQualificationRateChart() {
        const {lang,params} = this.props;
        const chartSet = params ? Object.assign({},params,{lang}) : {lang};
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
        const {partId,sampleSet,timeSet,productionTrend} = this.props.params;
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