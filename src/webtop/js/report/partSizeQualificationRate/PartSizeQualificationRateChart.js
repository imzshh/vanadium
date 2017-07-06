/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, {Component} from 'react';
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
        const {params,chartConfig,componentState,lang,dataSource} = this.props;
        const {isLoading,qualityStatistics} = this.state;
        const {isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,limit,codes,DataSourceName} = params || {};
        const tableParams = {isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected};
        const chartData = DataSourceName ? dataSource : qualityStatistics;
        const contentClassName = isLoading || !chartData ? 'v-hide-div' : '';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit || codes)){
            subTitle = lang.noSelectedSamples;
        }
        if(!partId && !regionId){
            subTitle = lang.noPointSelect;
        }
        const {borderWidth,borderColor,borderType} = chartConfig || {};
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }
        if(componentState == 'export'){
            return <div className='v-relative-wrapper v-background-color-white' style={borderStyle}>
                <div className="v-PartSizeQualificationRate-chart">
                    <div ref="partSizeQRChart" className='v-report-chart'/>
                </div>
                <div className="v-PartSizeQualificationRate-table">
                    <PartSizeQualificationRateTable data={chartData} params={tableParams}/>
                </div>
            </div>
        }
        return (
            <div className="v-relative-wrapper v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!chartData && !isLoading} title={lang.partSizeQualificationRateChart} subTitle={subTitle}/>
                <div className={contentClassName}>
                    <div className="v-PartSizeQualificationRate-chart">
                        <div ref="partSizeQRChart" className='v-report-chart'/>
                    </div>
                    <div className="v-PartSizeQualificationRate-table">
                        <PartSizeQualificationRateTable data={chartData} params={tableParams}/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.partSizeQRChart);
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName){
            this.initChartDataSourceSetting();
        }else{
            this.getQualificationRateChartData();
        }
    }

    componentWillReceiveProps(nextProps,nextState){
        const {params,dataStatus} = nextProps;
        const {DataSourceName} = params || {};
        if(DataSourceName && dataStatus != this.props.dataStatus && dataStatus != 100){
            this.setState({
                isLoading: false
            });
        }
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {onDataLoaded,componentState,params,chartConfig,dataSource,dataStatus,isMoving} = this.props;
        const {qualityStatistics,isDataLoaded} = this.state;
        const {DataSourceName} = params || {};
        let isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        let isUpdateChart = qualityStatistics != nextState.qualityStatistics || isMoving != nextProps.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        let isPageLoaded = isDataLoaded;
        if(DataSourceName){
            isUpdateData = false;
            isPageLoaded = dataStatus != nextProps.dataStatus && dataStatus != 100;
            isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextProps.isMoving ||
                !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        }
        if(isMoving != nextProps.isMoving){
            this.myChart = echarts.init(this.refs.partSizeQRChart);
        }
        if(isUpdateData){
            this.getQualificationRateChartData();
        }
        if(isUpdateChart){
            this.setQualificationRateChart();
        }
        myChart && myChart.resize();
        if(isPageLoaded && componentState == "export"){
            onDataLoaded && onDataLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    initChartDataSourceSetting(){
        const {componentState,onDataLoaded,dataStatus} = this.props;
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName && dataStatus != null){
            if(dataStatus == 100){
                this.setState({
                    isLoading: true
                });
            }else{
                this.setQualificationRateChart();
                if(componentState == "export"){
                    onDataLoaded && onDataLoaded();
                }
            }
        }
    }

    setQualificationRateChart() {
        const {lang,params,chartConfig,dataSource,isMoving} = this.props;
        const {DataSourceName} = params || {};
        const {qualityStatistics} = this.state;
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const chartData = DataSourceName ? dataSource : qualityStatistics;
        const option = chartUtility.setQualificationRateChart(chartData,chartSet);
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
        if ((partId || regionId) && ((timeFrom && timeTo) || limit || codes)) {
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