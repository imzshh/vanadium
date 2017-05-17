/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as controlChartApi from '../../apis/controlChartApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class ControlChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            controlCharts: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render(){
        const {component,zIndex,componentState,lang} = this.props;
        const {isLoading,controlCharts} = this.state;
        const {top,left,width,height,dimensionId,limit,timeFrom,timeTo} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading || !controlCharts ? 'v-hide-div' : 'v-report-control-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <div ref="controlChartTop" className='v-report-chart'/>
                <div ref="controlChartBottom" className='v-report-chart'/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!controlCharts && !isLoading} title={lang.controlChart} subTitle={subTitle}/>
                <div ref="controlChartTop" className={chartClassName}/>
                <div ref="controlChartBottom" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.topChart = echarts.init(this.refs.controlChartTop);
        this.bottomChart = echarts.init(this.refs.controlChartBottom);
        this.getControlChartsData();
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        const topChart = this.topChart;
        const bottomChart = this.bottomChart;
        const {controlCharts,isDataLoaded} = this.state;
        const isUpdateData = component != nextProps.component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
        const isUpdateChart = controlCharts != nextState.controlCharts;
        if(isUpdateData){
            this.getControlChartsData();
        }
        if(isUpdateChart){
            this.setControlChart();
        }
        topChart && topChart.resize();
        bottomChart && bottomChart.resize();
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

    setControlChart(){
        const {lang} = this.props;
        const {isLoading,controlCharts} = this.state;
        if(isLoading){
            return false;
        }
        const componentValues = objectUtility.integratedReportComponentData(this.props);
        const chartSet = componentValues ? Object.assign({},componentValues,{lang}) : {lang};
        const {topOption,bottomOption} = chartUtility.setControlChart(controlCharts,chartSet);
        const topChart = this.topChart;
        const bottomChart = this.bottomChart;
        topChart && topChart.setOption(topOption);
        bottomChart && bottomChart.setOption(bottomOption);
    }

    getControlChartsData(){
        const options = this.setRequestAgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            controlChartApi.getControlChartsData(options).then(({response,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        controlCharts: body.controlCharts,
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

    setRequestAgs(){
        const {dimensionId,limit,timeFrom,timeTo,codes,controlChartModes,subGroupCapacity} = objectUtility.integratedReportComponentData(this.props);
        let options = null;
        if(dimensionId && ((timeFrom && timeTo) || limit)){
            options = {
                limit: limit,
                measuredAtFrom: timeFrom,
                measuredAtTo: timeTo,
                codes: codes,
                controlChartModes: controlChartModes,
                subGroupCapacity: subGroupCapacity,
                dimensionId: dimensionId
            };
        }else{
            this.setState({
                controlCharts: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: ControlChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
