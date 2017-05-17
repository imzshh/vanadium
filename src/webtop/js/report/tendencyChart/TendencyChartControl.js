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

class TendencyChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            tendencyMetrics: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render(){
        const {component,zIndex,componentState,lang} = this.props;
        const {isLoading,tendencyMetrics} = this.state;
        const {top,left,width,height,dimensionId,timeFrom,timeTo,limit} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading || !tendencyMetrics ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <div ref="tendencyChart" className='v-report-chart'></div>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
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
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        const {tendencyMetrics,isDataLoaded} = this.state;
        const isUpdateData = component != nextProps.component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
        const isUpdateChart = tendencyMetrics != nextState.tendencyMetrics;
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
        const componentValues = objectUtility.integratedReportComponentData(this.props);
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
        const {dimensionId,timeFrom,timeTo,codes,limit} = objectUtility.integratedReportComponentData(this.props);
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
                tendencyMetrics: null,
                isDataLoaded: true
            });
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