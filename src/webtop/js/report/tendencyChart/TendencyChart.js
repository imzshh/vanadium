/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class TendencyChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            tendencyMetrics: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render(){
        const {params,chartConfig,componentState,dataSource,lang} = this.props;
        const {isLoading,tendencyMetrics} = this.state;
        const {dimensionId,timeFrom,timeTo,limit,codes,DataSourceName} = params || {};
        const data = DataSourceName ? dataSource : tendencyMetrics;
        const chartClassName = isLoading || !data ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit || codes)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        const {borderWidth,borderType,borderColor} = chartConfig || {};
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }
        if(componentState == 'export'){
            return <div ref="tendencyChart" className='v-report-chart v-background-color-white' style={borderStyle}></div>
        }
        return (
            <div className='v-report-chart v-background-color-white' style={borderStyle}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!data && !isLoading} title={lang.tendencyChart} subTitle={subTitle}/>
                <div ref="tendencyChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.tendencyChart);
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName){
            this.initChartDataSourceSetting();
        }else{
            this.listMetricsRequest();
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

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,params,chartConfig,dataSource,dataStatus,isMoving} = this.props;
        const {DataSourceName} = params || {};
        const {tendencyMetrics,isDataLoaded} = this.state;
        let isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        let isUpdateChart = tendencyMetrics != nextState.tendencyMetrics || isMoving != nextProps.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        let isLoaded = isDataLoaded;
        if(DataSourceName){
            isUpdateData = false;
            isLoaded = dataStatus != nextProps.dataStatus && dataStatus != 100;
            isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextProps.isMoving ||
                !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        }
        if(isMoving != nextProps.isMoving){
            this.myChart = echarts.init(this.refs.tendencyChart);
        }
        if(isUpdateData){
            this.listMetricsRequest();
        }
        let myChart = this.myChart;
        if(isUpdateChart){
            this.setTendencyChart();
        }
        myChart && myChart.resize();
        if(isLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    initChartDataSourceSetting(){
        const {componentState,onLoaded,dataStatus} = this.props;
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName && dataStatus != null){
            if(dataStatus == 100){
                this.setState({
                    isLoading: true
                });
            }else{
                this.setTendencyChart();
                if(componentState == "export"){
                    onLoaded && onLoaded();
                }
            }
        }
    }

    setTendencyChart(){
        const {lang,params,dataSource,chartConfig,isMoving} = this.props;
        const {tendencyMetrics} = this.state;
        const {DataSourceName} = params || {};
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const chartData = DataSourceName ? dataSource : tendencyMetrics;
        const option = chartUtility.setMetricChart(chartData,chartSet);
        let myChart = this.myChart;
        if(myChart){
            myChart.setOption(option);
        }
    }

    listMetricsRequest(){
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            metricSetApi.getDimensionMetricSet(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        tendencyMetrics: body.metricSet,
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.props.setError(err);
                    this.setState({
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            });
        });
    }

    setRequestArgs(){
        const {dimensionId,timeFrom,timeTo,codes,limit} = this.props.params || {};
        let options = null;
        if(dimensionId && ((timeFrom && timeTo) || limit || codes)){
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                dimensionIds: [parseInt(dimensionId,10)],
                includeDimensionStatistic: true
            };
        }else{
            this.setState({
                tendencyMetrics: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: TendencyChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});