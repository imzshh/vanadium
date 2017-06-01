/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component, PropTypes} from 'react';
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
        const {controlType,params,componentState,lang,metricSet,selected} = this.props;
        const {metrics,isLoading} = this.state;
        const {dimensionId,timeFrom,timeTo,limit,DataSourceName} = params || {};
        const data = DataSourceName ? metricSet : metrics;
        const {dimensions} = data || {};
        let dimensionName = '';
        let rangeValue = '-';
        let meanValue = '-';
        if(dimensions){
            const {statistic,code,name} = dimensions[0] || {};
            const {range,average} = statistic || {};
            dimensionName = code || name;
            rangeValue = range ? range.toFixed(2) : '-';
            meanValue = average ? average.toFixed(2) : '-';
        }
        const chartClassName = isLoading || !data ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        let controlClassName = 'v-dimension-control';
        let controlTwoClassName = 'v-dimension-control-two';
        if(selected){
            controlClassName = "v-dimension-control v-dimension-chart-control-move";
            controlTwoClassName = "v-dimension-control-two v-dimension-chart-control-move";
        }
        if(controlType != 'two'){
            return (
                <ul className={controlTwoClassName}>
                    <li>{dimensionName}</li>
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
        return (
            <ul className={controlClassName}>
                <li>
                    <ul className="v-dimension-control-header">
                        <li>-1.50</li>
                        <li>AV:{meanValue}</li>
                        <li>1.50</li>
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
                <li>{dimensionName}</li>
                <li>
                    <ul className="v-dimension-control-footer">
                        <li>CP</li>
                        <li>6σ</li>
                        <li>LST</li>
                        <li>ACC</li>
                    </ul>
                </li>
                <li>
                    <ul className="v-dimension-control-footer">
                        <li>5.32</li>
                        <li>7.4</li>
                        <li>6.45</li>
                        <li>3.33</li>
                    </ul>
                </li>
            </ul>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.dimensionChart);
        const {metricSet,componentState,onLoaded} = this.props;
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName){
            if(metricSet){
                this.setDimensionChart();
                if(componentState == "export"){
                    onLoaded && onLoaded();
                }
            }else{
                this.setState({
                    isLoading: true
                });
            }
        }else{
            this.listMetricsRequest();
        }
    }

    componentWillReceiveProps(nextProps,nextState){
        const {params,metricSet} = nextProps;
        const {DataSourceName} = params || {};
        if(DataSourceName && metricSet != this.props.metricSet){
            this.setState({
                isLoading: false
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        let myChart = this.myChart;
        const {onLoaded,componentState,params,metricSet,chartConfig} = this.props;
        const {DataSourceName} = params || {};
        const {metrics,isDataLoaded} = this.state;
        let isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        let isUpdateChart = metrics != nextState.metrics || !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        let isLoaded = isDataLoaded;
        if(DataSourceName){
            isUpdateData = false;
            isLoaded = metricSet != nextProps.metricSet;
            isUpdateChart = metricSet != nextProps.metricSet || !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        }
        if(isUpdateData){
            this.listMetricsRequest();
        }
        if(isUpdateChart){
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

    setDimensionChart(){
        const {lang,params,metricSet,chartConfig} = this.props;
        const {DataSourceName} = params || {};
        const {metrics} = this.state;
        const chartSet = Object.assign({},params,chartConfig,{lang});
        const chartData = DataSourceName ? metricSet : metrics;
        const option = chartUtility.setDimensionChart(chartData,chartSet);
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
        if(dimensionId && ((timeFrom && timeTo) || limit)){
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
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});