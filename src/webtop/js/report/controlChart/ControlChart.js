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
            isLoading: false
        };
    }

    render(){
        const {params,config,componentState,lang,dataSource} = this.props;

        if(componentState == 'archived'){
            return null;
        }
        
        const {isLoading} = this.state;
        const {dimensionId,limit,codes,timeFrom,timeTo} = params || {};
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-control-chart';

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
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.controlChart} subTitle={subTitle}/>
                <div ref="controlChartTop" className={chartClassName}></div>
                <div ref="controlChartBottom" className={chartClassName}></div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {onLoaded,componentState,dataStatus} = this.props;

        if(componentState  != "archived"){
            this.topChart = echarts.init(this.refs.controlChartTop);
            this.bottomChart = echarts.init(this.refs.controlChartBottom);
        }
        
        if(dataStatus != null && dataStatus != 100){
            if(componentState  != "archived"){
                this.setControlChart();
            }
            
            if(componentState  == "archived" || componentState  == "export"){
                onLoaded && onLoaded();
            }
            return;
        }
        this.getControlChartsData();
    }

    componentWillReceiveProps(nextProps,nextState){
        const {dataStatus,componentState} = nextProps;
        if(componentState  != "archived" && dataStatus != this.props.dataStatus){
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
        const {onLoaded,componentState,params,dataSource,dataStatus,isMoving} = this.props;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        if(isUpdateData){
            this.getControlChartsData();
        }

        if(componentState  != "archived"){
            const isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextProps.isMoving;
            if(isUpdateChart){
                if(isMoving != nextProps.isMoving){
                    this.topChart = echarts.init(this.refs.controlChartTop);
                    this.bottomChart = echarts.init(this.refs.controlChartBottom);
                }
                this.setControlChart();
            }
            this.topChart && this.topChart.resize();
            this.bottomChart && this.bottomChart.resize();
        }

        if(componentState  == "archived" || componentState == "export"){
            if(dataStatus != nextProps.dataStatus && dataStatus != 100){
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setControlChart(){
        const {lang,params,isMoving,dataSource} = this.props;
        const {isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const chartSet = Object.assign({},params,{lang,isShowTooltip: !isMoving});
        const {topOption,bottomOption} = chartUtility.setControlChart(dataSource,chartSet);
        const topChart = this.topChart;
        const bottomChart = this.bottomChart;
        topChart && topChart.setOption(topOption);
        bottomChart && bottomChart.setOption(bottomOption);
    }

    getControlChartsData(){
        const {onDataRequest,setError} = this.props;
        const options = this.setRequestAgs();
        if(!options){
            onDataRequest && onDataRequest(null,600);
            return null;
        }
        onDataRequest && onDataRequest(null,100);
        controlChartApi.getControlChartsData(options).then(({response,body}) => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(body.controlCharts,200);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(null,400);
                setError(err);
            }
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
