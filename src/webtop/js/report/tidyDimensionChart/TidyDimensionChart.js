/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class DimensionChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            metrics: null,
            isLoading: false,
            isDataLoaded: false
        }
    }

    render(){
        const {params,chartConfig,componentState,lang,metricSet,selected,dimension} = this.props;
        const {metrics,isLoading} = this.state;
        const {dimensionId,timeFrom,timeTo,limit,codes,DataSourceName} = params || {};
        const {borderColor,borderWidth,borderType} = chartConfig || {};
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            };
        }
        const data = DataSourceName ? metricSet : metrics;
        const {dimensions} = data || {};
        let dimensionName = '';
        let rangeValue = '-';
        let meanValue = '-';
        let partId = '';
        if(dimensions){
            const {statistic,code,name,modelId} = dimensions[0] || {};
            partId = modelId;
            const {range,average} = statistic || {};
            dimensionName = code || name;
            rangeValue = range ? range.toFixed(2) : '-';
            meanValue = average ? average.toFixed(2) : '-';
        }
        if(!dimensionName && dimensionId && dimension){
            const {code,name,modelId} = dimension["dimension_"+dimensionId] || {};
            partId = modelId;
            dimensionName = code || name;
        }
        const chartClassName = isLoading || !data ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit || codes)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        let controlTwoClassName = 'v-dimension-control-two';
        if(selected && (!componentState || componentState == 'edit')){
            controlTwoClassName = "v-dimension-control-two v-cursor-move";
        }
        let dimensionNameHtml = dimensionName;
        if(componentState == 'view' || componentState == 'export'){
            dimensionNameHtml = dimensionName && <Link to={`parts/${partId}/points/${dimensionId}/tendency`}>{dimensionName}</Link>;
        }
        return (
            <ul className={controlTwoClassName} style={borderStyle}>
                <li>{dimensionNameHtml}</li>
                <li>
                    <ul className="v-dimension-control-header">
                        <li>Range:{rangeValue}</li>
                        <li>Mean:{meanValue}</li>
                    </ul>
                </li>
                {
                    componentState == 'export' ?
                        <li>
                            <div ref="dimensionChart" className='v-report-chart'/>
                        </li> :
                        <li>
                            <LoadingControl title=" " isLoading={isLoading}/>
                            <DefaultContentPromptControl isShow={!data && !isLoading} title={lang.dimensionChartNav} subTitle={subTitle}/>
                            <div ref="dimensionChart" className={chartClassName}/>
                        </li>
                }
            </ul>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.dimensionChart);
        const {DataSourceName} = this.props.params || {};
        this.getDimensionData();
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
        let myChart = this.myChart;
        const {onLoaded,componentState,params,metricSet,dataStatus,chartConfig,isMoving} = this.props;
        const {DataSourceName} = params || {};
        const {metrics,isDataLoaded} = this.state;
        let isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        let isUpdateChart = metrics != nextState.metrics || isMoving != nextState.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        let isLoaded = isDataLoaded;
        if(DataSourceName){
            isUpdateData = false;
            isLoaded = dataStatus != nextProps.dataStatus && dataStatus != 100;
            isUpdateChart = metricSet != nextProps.metricSet || isMoving != nextProps.isMoving ||
                !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        }
        if(isUpdateData){
            this.listMetricsRequest();
        }
        if(isUpdateChart){
            if(isMoving != nextProps.isMoving){
                this.myChart = echarts.init(this.refs.dimensionChart);
            }
            this.setDimensionChart();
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
                this.setDimensionChart();
                if(componentState == "export"){
                    onLoaded && onLoaded();
                }
            }
        }
    }

    setDimensionChart(){
        const {lang,params,metricSet,chartConfig,isMoving} = this.props;
        const {DataSourceName} = params || {};
        const {metrics} = this.state;
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const chartData = DataSourceName ? metricSet : metrics;
        const option = chartUtility.setDimensionChart(chartData,chartSet);
        let myChart = this.myChart;
        if(myChart){
            myChart.setOption(option);
        }
    }

    getDimensionData(){
        const {detailsDimensionRequest,dimension,params} = this.props;
        const {dimensionId} = params || {};
        if((!dimension || !dimension['dimension_']) && dimensionId){
            detailsDimensionRequest(dimensionId);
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
                        metrics: body.metricSet,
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
        const {dimensionId,timeFrom,timeTo,codes,limit} =  this.props.params || {};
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
                metrics: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: DimensionChart,
    stateProps: [
        'lang',
        'dimension'
    ],
    actionProps: [
        'setError',
        'detailsDimensionRequest'
    ]
});