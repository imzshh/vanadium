/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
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
        const borderStyle = {
            border: `${borderWidth}px ${borderType} ${borderColor}`
        };
        const data = DataSourceName ? metricSet : metrics;
        const {dimensions} = data || {};
        let dimensionName = '';
        let meanValue = '-';
        let specLowerValue = '-';
        let specUpperValue = '-';
        let partId = '';
        if(dimensions){
            const {statistic,code,name,modelId,tolerances} = dimensions[0] || {};
            partId = modelId;
            const {average} = statistic || {};
            dimensionName = code || name;
            meanValue = average ? average.toFixed(2) : '-';
            tolerances && tolerances.forEach(tolerance => {
                if(tolerance.code == 'SpecLower' && tolerance.value != null){
                    specLowerValue = tolerance.value;
                }
                if(tolerance.code == 'SpecUpper' && tolerance.value != null){
                    specUpperValue = tolerance.value;
                }
            });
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
        let controlClassName = 'v-dimension-control';
        if(selected && (!componentState || componentState == 'edit')){
            controlClassName = "v-dimension-control v-cursor-move v-primary-border";
        }
        const statisticOptions = this.parseStatisticParams();
        let dimensionNameHtml = dimensionName;
        if(componentState == 'view' || componentState == 'export'){
            dimensionNameHtml = dimensionName && <Link to={`parts/${partId}/points/${dimensionId}/tendency`}>{dimensionName}</Link>;
        }
        return (
            <ul className={controlClassName} style={borderStyle}>
                <li>{dimensionNameHtml}</li>
                <li>
                    <ul className="v-dimension-control-header">
                        <li>{specLowerValue}</li>
                        <li>AV:{meanValue}</li>
                        <li>{specUpperValue}</li>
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
                <li>
                    <ul className="v-dimension-control-footer">
                        <li style={{backgroundColor: statisticOptions[0].color}}>{statisticOptions[0].name}</li>
                        <li style={{backgroundColor: statisticOptions[1].color}}>{statisticOptions[1].name}</li>
                        <li style={{backgroundColor: statisticOptions[2].color}}>{statisticOptions[2].name}</li>
                        <li style={{backgroundColor: statisticOptions[3].color}}>{statisticOptions[3].name}</li>
                    </ul>
                </li>
                <li>
                    <ul className="v-dimension-control-footer">
                        <li>{statisticOptions[0].value}</li>
                        <li>{statisticOptions[1].value}</li>
                        <li>{statisticOptions[2].value}</li>
                        <li>{statisticOptions[3].value}</li>
                    </ul>
                </li>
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
        let isUpdateChart = metrics != nextState.metrics ||  isMoving != nextState.isMoving ||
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

    parseStatisticParams(){
        let statisticOptions = [{
            name: 'CP',
            value: '-'
        },{
            name: '6σ',
            value: '-'
        },{
            name: 'LST',
            value: '-'
        },{
            name: 'ACC',
            value: '-'
        }];
        const {params,metricSet} = this.props;
        const {metrics} = this.state;
        const {DataSourceName,statisticParams} = params || {};
        const data = DataSourceName ? metricSet : metrics;
        let cpLower = 1,
            cpUpper = 1.33,
            ppLower = 1,
            ppUpper = 1.33,
            ppkLower = 1,
            ppkUpper = 1.33,
            sixSigmaLower = 2,
            sixSigmaUpper = 3,
            cpkLower = 1,
            cpkUpper = 1.33;
        const {dimensions} = data || {};
        let cpValue = '-';
        let cpkValue = '-';
        let ppValue = '-';
        let ppkValue = '-';
        let sixSigmaValue = '-';
        let rangeValue = '-';
        let percentageInSpecValue = '-';
        let specLowerValue = '-';
        let specUpperValue = '-';
        if(dimensions && dimensions[0]){
            const {statistic,tolerances} = dimensions[0] || {};
            const {value,color} = this.getLastDimension(dimensions[0]) || {};
            let lastValue = value != null ? parseFloat(value).toFixed(2) : '-';
            cpValue = statistic.cp != null ? parseFloat(statistic.cp).toFixed(2) : '-';
            cpkValue = statistic.cpk != null ? parseFloat(statistic.cpk).toFixed(2) : '-';
            ppValue = statistic.pp != null ? parseFloat(statistic.pp).toFixed(2) : '-';
            ppkValue = statistic.ppk != null ? parseFloat(statistic.ppk).toFixed(2) : '-';
            sixSigmaValue = statistic.sixSigma != null ? parseFloat(statistic.sixSigma).toFixed(2) : '-';
            rangeValue = statistic.range != null ? parseFloat(statistic.range).toFixed(2) : '-';
            percentageInSpecValue = statistic.percentageInSpec != null ? parseFloat(statistic.percentageInSpec).toFixed(2) : '-';
            tolerances && tolerances.forEach(tolerance => {
                if(tolerance.value == null){
                    return;
                }
                if(tolerance.code == 'SpecLower'){
                    specLowerValue = tolerance.value;
                }else if(tolerance.code == 'SpecUpper'){
                    specUpperValue = tolerance.value;
                }else if(tolerance.code == 'CpLower'){
                    cpLower = tolerance.value;
                }else if(tolerance.code == 'CpUpper'){
                    cpUpper = tolerance.value;
                }else if(tolerance.code == 'PpLower'){
                    ppLower = tolerance.value;
                }else if(tolerance.code == 'PpUpper'){
                    ppUpper = tolerance.value;
                }else if(tolerance.code == 'PpkLower'){
                    ppkLower = tolerance.value;
                }else if(tolerance.code == 'PpkUpper'){
                    ppkUpper = tolerance.value;
                }else if(tolerance.code == 'SixSigmaLower'){
                    sixSigmaLower = tolerance.value;
                }else if(tolerance.code == 'SixSigmaUpper'){
                    sixSigmaUpper = tolerance.value;
                }else if(tolerance.code == 'CpkLower'){
                    cpkLower = tolerance.value;
                }else if(tolerance.code == 'CpkUpper'){
                    cpkUpper = tolerance.value;
                }
            });
            statisticOptions = [{
                name: 'CP',
                value: cpValue,
                color: this.getBackgroundColor(statistic.cp,cpLower,cpUpper,'bigger')
            },{
                name: '6σ',
                value: sixSigmaValue,
                color: this.getBackgroundColor(statistic.sixSigma,sixSigmaLower,sixSigmaUpper)
            },{
                name: 'LST',
                value: lastValue,
                color: color
            },{
                name: 'ACC',
                value: percentageInSpecValue
            }];
            if(statisticParams){
                statisticParams.forEach((item,index) => {
                    statisticOptions[index].name = item == 'sixSigma' ?  '6σ' : item;
                    if(item == 'CP'){
                        statisticOptions[index].value = cpValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.cp,cpLower,cpUpper,'bigger');
                    }else if(item == 'CPK'){
                        statisticOptions[index].value = cpkValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.cpk,cpkLower,cpkUpper,'bigger');
                    }else if(item == 'PP'){
                        statisticOptions[index].value = ppValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.pp,ppLower,ppUpper,'bigger');
                    }else if(item == 'PPK'){
                        statisticOptions[index].value = ppkValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.ppk,ppkLower,ppkUpper,'bigger');
                    }else if(item == 'sixSigma'){
                        statisticOptions[index].value = sixSigmaValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.sixSigma,sixSigmaLower,sixSigmaUpper);
                    }else if(item == 'RNG'){
                        statisticOptions[index].value = rangeValue;
                    }else if(item == 'LST'){
                        statisticOptions[index].value = lastValue;
                        statisticOptions[index].color = color;
                    }else if(item == 'ACC'){
                        statisticOptions[index].value = percentageInSpecValue;
                    }
                });
            }
        }
        return statisticOptions;
    }

    getLastDimension(dimension){
        let dimensionObj = null;
        if(dimension){
            const {tolerances,metrics} = dimension;
            const toleranceJson = {};
            tolerances && tolerances.forEach(tolerance => {
                toleranceJson[tolerance.code] = tolerance.value;
            });
            metrics && metrics.forEach(metric => {
                if(metric.flag == 0 || metric.flag == 2){
                    return;
                }
                let backgroundColor = webtopUtility.getGreenColor();
                backgroundColor = chartUtility.getMeasuredValueDisplayColor(toleranceJson,metric.deviation);
                if(metric.flag == 4 || metric.flag == 8){
                    backgroundColor = webtopUtility.getGrayColor();
                }
                dimensionObj = {value:metric.deviation,color: backgroundColor};
            });
        }
        return dimensionObj;
    }

    getBackgroundColor(value,lower,upper,tendency){
        let backgroundColor;
        if(lower == null || upper == null){
            return backgroundColor;
        }
        if(value <= lower){
            if(tendency == 'bigger'){
                backgroundColor = webtopUtility.getRedColor();
            }else{
                backgroundColor = webtopUtility.getGreenColor();
            }
        }else if(value > lower && value < upper){
            backgroundColor = webtopUtility.getYellowColor();
        }else if(value >= upper){
            if(tendency == 'bigger'){
                backgroundColor = webtopUtility.getGreenColor();
            }else{
                backgroundColor = webtopUtility.getRedColor();
            }
        }
        return backgroundColor;
    }

    setDimensionChart(){
        const {lang,params,metricSet,chartConfig,isMoving} = this.props;
        const {DataSourceName} = params || {};
        const {metrics} = this.state;
        const chartSet = Object.assign({},params,chartConfig,{lang,noTitle: true,isShowTooltip: !isMoving});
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
        'appState',
        'dimension'
    ],
    actionProps: [
        'setError',
        'detailsDimensionRequest'
    ]
});