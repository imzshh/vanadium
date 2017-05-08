/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';
import LoadingControl from '../LoadingControl';

class TendencyChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            tendencyMetrics: null,
            isLoading: false
        };
    }

    render(){
        const {component,zIndex,componentState} = this.props;
        const {isLoading} = this.state;
        const {top,left,width,height} = objectUtility.integratedReportComponentData(component);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading ? 'v-hide-div' : 'v-report-chart';
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <div ref="tendencyChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.tendencyChart);
        const {component,onInitSet,index,componentState} = this.props;
        if(componentState != 'view'){
            onInitSet && onInitSet(component,index);
        }
        this.listMetricsRequest();
    }

    componentDidUpdate(nextProps,nextState){
        let myChart = this.myChart;
        const {tendencyMetrics} = this.state;
        const isUpdateData = this.props.component != nextProps.component;
        const isUpdateChart = tendencyMetrics != nextState.tendencyMetrics;
        if(isUpdateData){
            this.listMetricsRequest();
        }
        if(isUpdateChart){
            this.setTendencyChart();
        }
        myChart && myChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }

    setTendencyChart(){
        const {lang,component} = this.props;
        const {tendencyMetrics,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const componentValues = objectUtility.integratedReportComponentData(component);
        const chartSet = componentValues ? Object.assign({},componentValues,{lang}) : {lang};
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
            isLoading: true
        },() => {
            metricSetApi.getDimensionMetricSet(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        tendencyMetrics: body.metricSet,
                        isLoading: false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.props.setError(err);
                    this.setState({
                        isLoading: false
                    });
                }
            });
        });
    }

    setRequestArgs(){
        const {dimensionId,timeFrom,timeTo,codes,limit} = objectUtility.integratedReportComponentData(this.props.component);
        let options = null;
        if(dimensionId){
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
    component: TendencyChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});