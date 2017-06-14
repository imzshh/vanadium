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
        const {params,componentState,lang} = this.props;
        const {isLoading,tendencyMetrics} = this.state;
        const {dimensionId,timeFrom,timeTo,limit,codes} = params || {};
        const chartClassName = isLoading || !tendencyMetrics ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit || codes)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        if(componentState == 'export'){
            return <div ref="tendencyChart" className='v-report-chart'></div>
        }
        return (
            <div className='v-report-chart'>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!tendencyMetrics && !isLoading} title={lang.tendencyChart} subTitle={subTitle}/>
                <div ref="tendencyChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.tendencyChart);
        this.listMetricsRequest();
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,params,chartConfig} = this.props;
        const {tendencyMetrics,isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = tendencyMetrics != nextState.tendencyMetrics || !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        if(isUpdateData){
            this.listMetricsRequest();
        }
        let myChart = this.myChart;
        if(isUpdateChart){
            this.setTendencyChart();
        }
        myChart && myChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setTendencyChart(){
        const {lang,params,chartConfig} = this.props;
        const {tendencyMetrics,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const chartSet = Object.assign({},params,chartConfig,{lang});
        const option = chartUtility.setMetricChart(tendencyMetrics,chartSet);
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