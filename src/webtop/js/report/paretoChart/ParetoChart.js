/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as paretoApi from '../../apis/paretoApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class ParetoChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false
        };
    }

    render(){
        const {params,chartConfig,componentState,lang,dataSource} = this.props;

        if(componentState == "archived"){
            return null;
        }

        const {isLoading} = this.state;
        const {partId,timeFrom,timeTo,limit,codes} = params || {};
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-chart';

        let subTitle = '';
        if(!((timeFrom && timeTo) || limit || codes)){
            subTitle = lang.noSelectedSamples;
        }
        if(!partId){
            subTitle = lang.noSelectedPart;
        }

        const {borderWidth,borderType,borderColor} = chartConfig || {};
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }

        if(componentState == 'export'){
            return <div ref="paretoChart" className='v-report-chart v-background-color-white' style={borderStyle}/>
        }
        
        return (
            <div className="v-report-chart v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.paretoChart} subTitle={subTitle}/>
                <div ref="paretoChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {onLoaded,componentState,dataStatus} = this.props;
        if(componentState != 'archived'){
            this.paretoChart = echarts.init(this.refs.paretoChart);
        }
        
        if(dataStatus != null && dataStatus != 100){

            if(componentState != 'archived'){
                this.setParetoChart();
            }
            
            if(componentState == 'archived' || componentState == 'export'){
                onLoaded && onLoaded();
            }
            return;
        }
        this.getParetoChartData();
    }

    componentWillReceiveProps(nextProps,nextState){
        const {dataStatus,componentState} = nextProps;
        if(componentState != 'archived' && dataStatus != this.props.dataStatus){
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
        const {onLoaded,componentState,params,chartConfig,isMoving,dataSource,dataStatus} = this.props;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        if(isUpdateData){
            this.getParetoChartData();
        }

        if(componentState != 'archived'){
            const isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextProps.isMoving ||
                        !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
            if(isUpdateChart){
                this.paretoChart = echarts.init(this.refs.paretoChart);
                this.setParetoChart();
            }
            this.paretoChart && this.paretoChart.resize();
        }
        
        if(componentState == "export" || componentState == "archived"){
            if(dataStatus != nextProps.dataStatus && dataStatus != 100){
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setParetoChart(){
        const {lang,params,chartConfig,isMoving,dataSource} = this.props;
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const option = chartUtility.setParetoChart(dataSource,chartSet);
        const paretoChart = this.paretoChart;
        paretoChart && paretoChart.setOption(option);
    }

    getParetoChartData(){
        const {onDataRequest,setError} = this.props;
        const options = this.setRequestAgs();
        if(!options){
            onDataRequest && onDataRequest(null,600);
            return null;
        }
        onDataRequest && onDataRequest(null,100);
        paretoApi.getParetoReport(options).then(({response, body}) => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(body.paretoItems,200);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(null,400);
                setError(err);
            }
        });
    }

    setRequestAgs(){
        const {partId,timeFrom,timeTo,codes,limit,orderByDesc,statType} = this.props.params || {};
        let options = null;
        if(partId && ((timeFrom && timeTo) || limit || codes)){
            if(!statType){
                return null;
            }
            options = {
                modelId: partId,
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                orderByDesc: orderByDesc,
                statType: statType,
            };
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: ParetoChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});