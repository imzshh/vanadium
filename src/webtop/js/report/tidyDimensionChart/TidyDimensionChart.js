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
            isLoading: false,
        }
    }

    render(){
        const {params,chartConfig,componentState,lang,dataSource,selected,dimension} = this.props;
        const {isLoading} = this.state;
        const {dimensionId,timeFrom,timeTo,limit,codes} = params || {};
        const {borderColor,borderWidth,borderType} = chartConfig || {};
        let borderStyle = {};
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            };
        }
        const {dimensions} = dataSource || {};
        let dimensionName = '';
        let rangeValue = '-';
        let meanValue = '-';
        let partId = '';
        let titleStyle = null;
        if(dimensions){
            const {statistic,code,name,modelId,formula} = dimensions[0] || {};
            if(formula){
                borderStyle.backgroundColor = "#e0e0e0";
                titleStyle = {
                    backgroundColor: "#80ffff"
                };
            }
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
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-chart';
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
            dimensionNameHtml = dimensionName && <Link className="v-dimension-control-title" to={`parts/${partId}/points/${dimensionId}/tendency`} target="_blank">{dimensionName}</Link>;
        }
        return (
            <ul className={controlTwoClassName} style={borderStyle}>
                <li style={titleStyle}>{dimensionNameHtml}</li>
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
                            <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.dimensionChartNav} subTitle={subTitle}/>
                            <div ref="dimensionChart" className={chartClassName}/>
                        </li>
                }
            </ul>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.dimensionChart);
        const {onLoaded,componentState,dataStatus,dataSource,chartConfig} = this.props;
        const {DataSourceName} = chartConfig || {};
        if(dataStatus != null && dataStatus != 100){
            const {dimensions} = dataSource || {};
            if(!dimensions || !dimensions[0]){
                this.getDimensionData();
            }
            this.setDimensionChart();
            componentState  == "export" && onLoaded && onLoaded();
            return;
        }
        if(!DataSourceName){
            this.getDimensionData();
            this.listMetricsRequest();
        }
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

    componentDidUpdate(nextProps,nextState){
        let myChart = this.myChart;
        const {onLoaded,componentState,params,dataSource,dataStatus,chartConfig,isMoving} = this.props;
        const {DataSourceName} = chartConfig || {};
        let isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        let isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextState.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        if(!DataSourceName && isUpdateData){
            this.listMetricsRequest();
        }
        if(isUpdateChart){
            if(isMoving != nextProps.isMoving){
                this.myChart = echarts.init(this.refs.dimensionChart);
            }
            this.setDimensionChart();
        }
        myChart && myChart.resize();
        if(componentState == "export" && dataStatus != nextProps.dataStatus && dataStatus != 100){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setDimensionChart(){
        const {lang,params,dataSource,chartConfig,isMoving} = this.props;
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const option = chartUtility.setDimensionChart(dataSource,chartSet);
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
        const {onDataRequest,setError} = this.props;
        const options = this.setRequestArgs();
        if(!options){
            onDataRequest && onDataRequest(null,600);
            return null;
        }
        onDataRequest && onDataRequest(null,100);
        metricSetApi.getDimensionMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(body.metricSet,200);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(null,400);
                setError(err);
            }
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