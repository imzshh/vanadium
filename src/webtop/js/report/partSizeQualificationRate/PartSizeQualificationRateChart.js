/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as qualificationRateApi from  '../../apis/qualificationRateApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';
import PartSizeQualificationRateTable from './PartSizeQualificationRateTable';

class PartSizeQualificationRateChart extends Component {

    constructor(props) {
        super(props);
        this.state = {
            qualityStatistics: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render() {
        const {params,componentState,lang} = this.props;
        const {isLoading,qualityStatistics} = this.state;
        const {isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,limit} = params || {};
        const tableParams = {isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected};
        const contentClassName = isLoading || !qualityStatistics ? 'v-hide-div' : '';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!partId && !regionId){
            subTitle = lang.noPointSelect;
        }
        if(componentState == 'export'){
            return <div className='v-report-component-wrapper'>
                <div className="v-PartSizeQualificationRate-chart">
                    <div ref="partSizeQRChart" className='v-report-chart'/>
                </div>
                <div className="v-PartSizeQualificationRate-table">
                    <PartSizeQualificationRateTable data={qualityStatistics} params={tableParams}/>
                </div>
            </div>
        }
        return (
            <div className="v-report-component-wrapper">
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!qualityStatistics && !isLoading} title={lang.partSizeQualificationRateChart} subTitle={subTitle}/>
                <div className={contentClassName}>
                    <div className="v-PartSizeQualificationRate-chart">
                        <div ref="partSizeQRChart" className='v-report-chart'/>
                    </div>
                    <div className="v-PartSizeQualificationRate-table">
                        <PartSizeQualificationRateTable data={qualityStatistics} params={tableParams}/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.partSizeQRChart);
        this.getQualificationRateChartData();
    }

    componentDidUpdate(nextProps,nextState) {
        const {onDataLoaded,componentState,params,chartConfig} = this.props;
        const {qualityStatistics,isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = qualityStatistics != nextState.qualityStatistics || !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        if(isUpdateData){
            this.getQualificationRateChartData();
        }
        let myChart = this.myChart;
        if(isUpdateChart){
            this.setQualificationRateChart();
            this.setPageAttributes(qualityStatistics);
        }
        myChart && myChart.resize();
        if(isDataLoaded && componentState == "export"){
            onDataLoaded && onDataLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setPageAttributes(qualityStatistics){
        const {onDataChange} = this.props;
        onDataChange && onDataChange(qualityStatistics);
    }

    setQualificationRateChart() {
        const {lang,params,chartConfig} = this.props;
        const {qualityStatistics,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const chartSet = Object.assign({},params,chartConfig,{lang});
        const option = chartUtility.setQualificationRateChart(qualityStatistics,chartSet);
        let myChart = this.myChart = echarts.init(this.refs.partSizeQRChart);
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
        const {partId,regionId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit} = this.props.params || {};
        let options = null;
        if ((partId || regionId) && ((timeFrom && timeTo) || limit)) {
            let periodDate = new Date();
            options = {
                modelId: partId,
                regionId: regionId,
                reportGroupType: 'cycle',
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes,
                beginTime: periodDate,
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
    component: PartSizeQualificationRateChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});