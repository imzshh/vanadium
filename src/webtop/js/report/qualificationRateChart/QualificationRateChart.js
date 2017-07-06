/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as qualificationRateApi from  '../../apis/qualificationRateApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class QualificationRateChart extends Component {

    constructor(props) {
        super(props);
        this.state = {
            qualityStatistics: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render() {
        const {params,componentState,lang,chartConfig} = this.props;
        const {isLoading,qualityStatistics} = this.state;
        const {timeFrom,timeTo,limit,codes,reportGroupType,reportDurationType,beginTime,partId} = params || {};
        const chartClassName = isLoading || !qualityStatistics ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        const isCycle = reportGroupType == 'cycle' && ((timeFrom && timeTo) || limit || codes);
        const isRegion = reportGroupType == 'region' && ((timeFrom && timeTo) || limit || codes);
        const isTime = reportGroupType == 'period' && (beginTime && reportDurationType);
        if(!(isCycle || isRegion || isTime)){
            subTitle = lang.noSelectedSamples;
        }
        if(!partId){
            subTitle = lang.noSelectedPart;
        }
        let chartBorder = null;
        const {borderWidth,borderType,borderColor} = chartConfig || {};
        if(borderWidth && borderColor){
            chartBorder = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }
        if(componentState == 'export'){
            return <div ref="qualificationRateChart" className='v-report-chart' style={chartBorder}/>
        }
        return (
            <div className="v-report-chart v-background-color-white" style={chartBorder}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!qualityStatistics && !isLoading} title={lang.qualificationRateChart} subTitle={subTitle}/>
                <div ref="qualificationRateChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.qualificationRateChart);
        this.getQualificationRateChartData();
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {onLoaded,componentState,params,chartConfig} = this.props;
        const {qualityStatistics,isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = qualityStatistics != nextState.qualityStatistics || !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        if(isUpdateData){
            this.getQualificationRateChartData();
        }
        if(isUpdateChart){
            this.setQualificationRateChart();
        }
        myChart && myChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setQualificationRateChart() {
        const {lang,params,chartConfig} = this.props;
        const {qualityStatistics,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const chartSet = Object.assign({},params,chartConfig,{lang});
        const option = chartUtility.setQualificationRateChart(qualityStatistics,chartSet);
        let myChart = this.myChart = echarts.init(this.refs.qualificationRateChart);
        if (myChart) {
            myChart.setOption(option);
        }
    }

    getQualificationRateChartData() {
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            qualificationRateApi.getQualificationRate(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        qualityStatistics: body.qualityStatistics,
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag) {
                    this.props.setError(err);
                    this.setState({
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            });
        });
    }

    setRequestArgs() {
        const {partId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit,reportDurationType,reportGroupType,beginTime} = this.props.params || {};
        let options = null;
        let durationType = reportDurationType ? parseInt(reportDurationType,10) : reportDurationType;
        const isCycle = reportGroupType == 'cycle' && ((timeFrom && timeTo) || limit || codes);
        const isRegion = reportGroupType == 'region' && ((timeFrom && timeTo) || limit || codes);
        const isTime = reportGroupType == 'period' && (beginTime && reportDurationType);
        if (partId && (isCycle || isRegion || isTime)) {
            options = {
                modelId: partId,
                reportGroupType: reportGroupType || 'cycle',
                reportDurationType: durationType,
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes,
                beginTime: beginTime,
                isTrendSelected: isTrendSelected,
                isSpecSelected: isSpecSelected,
                isRejectSelected: isRejectSelected,
                isUndeterminedSelected: isUndeterminedSelected
            };
        }else{
            this.setState({
                qualityStatistics: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: QualificationRateChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});