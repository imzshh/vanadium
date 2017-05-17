/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class DimensionChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            metrics: null,
            isLoading: false,
            isDataLoaded: false
        }
    }

    render(){
        const {zIndex,componentState,lang} = this.props;
        const {metrics,isLoading} = this.state;
        const {controlType,top,left,dimensionId,timeFrom,timeTo,limit} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const {dimensions} = metrics || {};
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
        const chartClassName = isLoading || !metrics ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        if(controlType != 'two'){
            return (
                <ul className="v-dimension-control-two" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <li>{dimensionName}</li>
                    <li>
                        <ul className="v-dimension-control-header">
                            <li>Range:{rangeValue}</li>
                            <li>Mean:{meanValue}</li>
                        </ul>
                    </li>
                    <li>
                        <LoadingControl title=" " isLoading={isLoading}/>
                        <DefaultContentPromptControl isShow={!metrics && !isLoading} title={lang.dimensionChartNav} subTitle={subTitle}/>
                        <div ref="dimensionChart" className={chartClassName}/>
                    </li>
                </ul>
            )
        }
        return (
            <ul className="v-dimension-control" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <li>
                    <ul className="v-dimension-control-header">
                        <li>-1.50</li>
                        <li>AV:23.50</li>
                        <li>1.50</li>
                    </ul>
                </li>
                <li>
                    <LoadingControl title=" " isLoading={isLoading}/>
                    <DefaultContentPromptControl isShow={!metrics} title={lang.dimensionChartNav} subTitle={subTitle}/>
                    <div ref="dimensionChart" className={chartClassName}/>
                </li>
                <li>asdjahsdjah</li>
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
        this.listMetricsRequest();
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        let myChart = this.myChart;
        const {metrics,isDataLoaded} = this.state;
        const isUpdateData = component != nextProps.component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
        const isUpdateChart = metrics != nextState.metrics;
        if(isUpdateData){
            this.listMetricsRequest();
        }
        if(isUpdateChart){
            this.setDimensionChart();
        }
        myChart && myChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }

    setDimensionChart(){
        const {lang} = this.props;
        const {metrics,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const componentValues = objectUtility.integratedReportComponentData(this.props);
        const chartSet = componentValues ? Object.assign({},componentValues,{lang}) : {lang};
        const option = chartUtility.setMetricChart(metrics,chartSet);
        let myChart = this.myChart;
        if(myChart){
            // option.xAxis.show = true;
            // option.xAxis.axisLabel = {
            //     rotate: 90,
            //         interval: 0,
            //         textStyle: {
            //         fontSize: 2
            //     }
            // };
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
        const {dimensionId,timeFrom,timeTo,codes,limit} =  objectUtility.integratedReportComponentData(this.props);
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
    component: DimensionChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
