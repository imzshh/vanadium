/**
 * Created by benyue.liu on 2017/7/5.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from 'LoadingControl';
import FMOutOfToleranceDistributionBox from './FMOutOfToleranceDistributionBox';

class FMOutOfToleranceDistributionChart extends Component {

    constructor(props) {
        super(props);
        this.state = {
            distributionChartData: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render() {
        const {params,componentState,lang,dataSource} = this.props;
        const {isLoading,distributionChartData} = this.state;
        const {partId,DataSourceName} = params || {};
        const chartData = DataSourceName ? dataSource : distributionChartData;
        const contentClassName = isLoading || !chartData ? 'v-hide-div' : '';
        let subTitle = '';
        if(!partId){
            subTitle = lang.noSelectedPart;
        }
        this.getCurrentPartData();
        if(componentState == 'export'){
            return <div className='v-relative-wrapper v-background-color-white'>
                <div className="v-distribution-chart">
                    <div ref="distributionChart" className='v-report-chart'/>
                </div>
                <div className="v-distribution-chart-box">
                    <FMOutOfToleranceDistributionBox data={chartData}/>
                </div>
            </div>
        }
        return (
            <div className="v-relative-wrapper v-background-color-white">
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!chartData && !isLoading} title={lang.FMOutOfToleranceDistributionChart} subTitle={subTitle}/>
                <div className={contentClassName}>
                    <div className="v-distribution-chart">
                        <div ref="distributionChart" className='v-report-chart'/>
                    </div>
                    <div className="v-distribution-chart-box">
                        <FMOutOfToleranceDistributionBox data={chartData}/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.distributionChart);
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName){
            this.initChartDataSourceSetting();
        }else{
            this.getDistributionChartData();
        }
    }

    componentWillReceiveProps(nextProps,nextState){
        const {params,dataStatus,parts} = nextProps;
        const {DataSourceName} = params || {};
        if(DataSourceName){
            if(dataStatus != this.props.dataStatus && dataStatus != 100){
                this.setState({
                    isLoading: false,
                });
            }
        }else{
            if(parts != this.props.parts){
                this.setState({
                    isLoading: false,
                    isDataLoaded: true
                });
            }
        }
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {onDataLoaded,componentState,params,chartConfig,dataSource,dataStatus,isMoving,parts} = this.props;
        const {isDataLoaded,distributionChartData} = this.state;
        const {DataSourceName} = params || {};
        let isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        let isUpdateChart = parts != nextProps.parts || isMoving != nextProps.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        let isPageLoaded = isDataLoaded;
        if(DataSourceName){
            isUpdateData = false;
            isPageLoaded = dataStatus != nextProps.dataStatus && dataStatus != 100;
            isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextProps.isMoving ||
                !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        }
        if(isMoving != nextProps.isMoving){
            this.myChart = echarts.init(this.refs.distributionChart);
        }
        if(isUpdateData){
            this.getDistributionChartData();
        }
        if(isUpdateChart){
            this.setDistributionChart();
        }
        myChart && myChart.resize();
        if(isPageLoaded && componentState == "export"){
            onDataLoaded && onDataLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getCurrentPartData(){
        const {parts,params} = this.props;
        const {partId} = params || {};
        const currentModel = parts && partId && parts.getById(partId);
        if(currentModel){
            console.log("dimensions",currentModel.get("dimensions"));
            console.log("regions",currentModel.get("regions"));
        }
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
                this.setDistributionChart();
                if(componentState == "export"){
                    onDataLoaded && onDataLoaded();
                }
            }
        }
    }

    setDistributionChart() {
        const {lang,params,chartConfig,dataSource,isMoving} = this.props;
        const {distributionChartData} = this.state;
        const {DataSourceName} = params || {};
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const chartData = DataSourceName ? dataSource : distributionChartData;
        // const option = chartUtility.setQualificationRateChart(chartData,chartSet);
        // let myChart = this.myChart = echarts.init(this.refs.distributionChart);
        // if (myChart) {
        //     myChart.setOption(option);
        // }
    }

    getDistributionChartData() {
        const {getModelDetailRequest} = this.props;
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            getModelDetailRequest(options);
        });
    }

    setRequestArgs() {
        const {parts} = this.props;
        const {partId} = this.props.params || {};
        let options = null;
        const part = parts && partId && parts.getById(partId);
        const dimensions = part && part.get('dimensions');
        if (partId && !dimensions) {
            options = {
                modelId: partId
            };
        }else{
            this.setState({
                isDataLoaded: true
            });
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: FMOutOfToleranceDistributionChart,
    stateProps: [
        'lang',
        'dimensions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});