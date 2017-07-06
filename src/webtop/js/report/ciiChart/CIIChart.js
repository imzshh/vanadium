/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, {Component} from 'react';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as ciiApi from '../../apis/ciiApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class CIIChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            ciiStatistics: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render(){
        const {componentState,lang,params,chartConfig} = this.props;
        const {isLoading,ciiStatistics} = this.state;
        const {partId,timeFrom,timeTo} = params || {};
        const chartClassName = isLoading || !ciiStatistics ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!(timeFrom && timeTo)){
            subTitle = lang.noTimeIntervalIsSet;
        }
        if(!partId){
            subTitle = lang.noSelectedPart;
        }
        let chartBorder = null;
        const {borderWidth,borderType,borderColor} = chartConfig || {};
        if(borderWidth && borderColor){
            chartBorder = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }
        if(componentState == 'export'){
            return <div ref="ciiChart" className='v-report-chart v-background-color-white' style={chartBorder}/>;
        }
        return (
            <div className="v-report-chart v-background-color-white" style={chartBorder}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!ciiStatistics && !isLoading} title={lang.ciiReport} subTitle={subTitle}/>
                <div ref="ciiChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.ciiChart = echarts.init(this.refs.ciiChart);
        this.getCIIChartData();
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,params,chartConfig,isMoving} = this.props;
        const ciiChart = this.ciiChart;
        const {ciiStatistics,isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = ciiStatistics != nextState.ciiStatistics || isMoving != nextProps.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        if(isUpdateData){
            this.getCIIChartData();
        }
        if(isUpdateChart){
            if(isMoving != nextProps.isMoving){
                this.ciiChart = echarts.init(this.refs.ciiChart);
            }
            this.setCIIChart();
        }
        ciiChart && ciiChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setCIIChart(){
        const {lang,params,chartConfig,isMoving} = this.props;
        const {ciiStatistics,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const option = chartUtility.setCIIChart(ciiStatistics,chartSet);
        const ciiChart = this.ciiChart;
        ciiChart && ciiChart.setOption(option);
    }

    getCIIChartData(){
        const options = this.setRequestAgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            ciiApi.getCiiReport(options).then(({response, body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        ciiStatistics: body.statistics,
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
        let {partId,timeFrom,timeTo,statisticPeriodType} = this.props.params || {};
        if(statisticPeriodType){
            statisticPeriodType = parseInt(statisticPeriodType,10);
        }
        let options = null;
        if(partId && timeFrom && timeTo){
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                statisticPeriodType: statisticPeriodType,
                modelId: partId
            };
        }else{
            this.setState({
                ciiStatistics: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: CIIChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});