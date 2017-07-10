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
            isLoading: false
        };
    }

    render() {
        const {params,componentState,lang,chartConfig,dataSource} = this.props;
        const {isLoading} = this.state;
        const {timeFrom,timeTo,limit,codes,reportGroupType,reportDurationType,beginTime,partId} = params || {};
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-chart';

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
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.qualificationRateChart} subTitle={subTitle}/>
                <div ref="qualificationRateChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.qualificationRateChart);
        const {onLoaded,componentState,dataStatus} = this.props;
        if(dataStatus != null && dataStatus != 100){
            this.setQualificationRateChart();
            componentState  == "export" && onLoaded && onLoaded();
            return;
        }
        this.getQualificationRateChartData();
    }

    componentWillReceiveProps(nextProps,nextState){
        const {dataStatus} = nextProps;
        if(dataStatus != this.props.dataStatus){
            if(dataStatus == 100){
                this.setState({
                    isLoading: true
                });
            }else{
                this.setState({
                    isLoading: false
                });
            }
        }
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {onLoaded,componentState,params,chartConfig,dataSource,dataStatus} = this.props;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = dataSource != nextProps.dataSource || !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        if(isUpdateData){
            this.getQualificationRateChartData();
        }
        if(isUpdateChart){
            this.setQualificationRateChart();
        }
        myChart && myChart.resize();
        if(componentState == "export" && dataStatus != nextProps.dataStatus && dataStatus != 100){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setQualificationRateChart() {
        const {lang,params,chartConfig,dataSource} = this.props;
        const chartSet = Object.assign({},params,chartConfig,{lang});
        const option = chartUtility.setQualificationRateChart(dataSource,chartSet);
        let myChart = this.myChart = echarts.init(this.refs.qualificationRateChart);
        if (myChart) {
            myChart.setOption(option);
        }
    }

    getQualificationRateChartData() {
        const {onDataRequest,setError} = this.props;
        const options = this.setRequestArgs();
        if(!options){
            onDataRequest && onDataRequest(null,600);
            return null;
        }
        onDataRequest && onDataRequest(null,100);
        qualificationRateApi.getQualificationRate(options).then(({request,body}) => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(body.qualityStatistics,200);
            }
        }).catch(err => {
            if(this.isMountedFlag) {
                onDataRequest && onDataRequest(null,400);
                setError(err);
            }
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