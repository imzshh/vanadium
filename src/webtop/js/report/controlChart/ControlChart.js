/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as controlChartApi from '../../apis/controlChartApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class ControlChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            controlCharts: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render(){
        const {params,config,componentState,lang} = this.props;
        const {isLoading,controlCharts} = this.state;
        const {dimensionId,limit,codes,timeFrom,timeTo} = params || {};
        const chartClassName = isLoading || !controlCharts ? 'v-hide-div' : 'v-report-control-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit || codes)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        const {borderWidth,borderType,borderColor} = config || {};
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }
        if(componentState == 'export'){
            return <div className='v-report-chart v-background-color-white' style={borderStyle}>
                <div ref="controlChartTop" className='v-report-control-chart'></div>
                <div ref="controlChartBottom" className='v-report-control-chart'></div>
            </div>;
        }
        return (
            <div className='v-report-chart v-background-color-white' style={borderStyle}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!controlCharts && !isLoading} title={lang.controlChart} subTitle={subTitle}/>
                <div ref="controlChartTop" className={chartClassName}></div>
                <div ref="controlChartBottom" className={chartClassName}></div>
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
        const {onLoaded,componentState,params,isMoving} = this.props;
        const topChart = this.topChart;
        const bottomChart = this.bottomChart;
        const {controlCharts,isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = controlCharts != nextState.controlCharts || isMoving != nextProps.isMoving;
        if(isUpdateData){
            this.getControlChartsData();
        }
        if(isUpdateChart){
            if(isMoving != nextProps.isMoving){
                this.topChart = echarts.init(this.refs.controlChartTop);
                this.bottomChart = echarts.init(this.refs.controlChartBottom);
            }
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

    setControlChart(){
        const {lang,params,isMoving} = this.props;
        const {isLoading,controlCharts} = this.state;
        if(isLoading){
            return false;
        }
        const chartSet = Object.assign({},params,{lang,isShowTooltip: !isMoving});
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
        const {dimensionId,limit,timeFrom,timeTo,codes,controlChartModes,subGroupCapacity} = this.props.params || {};
        let options = null;
        if(dimensionId && ((timeFrom && timeTo) || limit || codes)){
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
    component: ControlChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
