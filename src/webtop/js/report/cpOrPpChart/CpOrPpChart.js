/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as dimensionRangeStatisticsApi from '../../apis/dimensionRangeStatisticsApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class CpOrPpChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            chartData: null,
            subChartData: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render(){
        const {params,chartConfig,componentState,lang} = this.props;
        const {isLoading,chartData} = this.state;
        const {partId,timeFrom,timeTo} = params || {};
        const chartClassName = isLoading || !chartData ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!(timeFrom && timeTo)){
            subTitle = lang.noTimeIntervalIsSet;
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
            return <div ref="cpOrPpChart" className='v-report-chart v-background-color-white' style={borderStyle}></div>
        }
        return (
            <div className="v-report-chart v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!chartData && !isLoading} title={lang.cpCpkReport} subTitle={subTitle}/>
                <div ref="cpOrPpChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.cpOrPpChart);
        this.requestCpPpReport();
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,params,chartConfig,isMoving} = this.props;
        const {periodType} = params || {};
        const {chartData,subChartData,isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = chartData != nextState.chartData || isMoving != nextProps.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        const isUpdateSubChart = subChartData != nextState.subChartData || isMoving != nextProps.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        if(isMoving != nextProps.isMoving){
            this.myChart = echarts.init(this.refs.cpOrPpChart);
        }
        if(isUpdateData){
            this.requestCpPpReport();
        }
        let period = periodType ? parseInt(periodType,10) : periodType;
        if(period == 16){
            isUpdateChart && this.setCpOrPpChart();
        }else{
            isUpdateSubChart && this.setCpOrPpChart();
        }
        let myChart = this.myChart;
        myChart && myChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setCpOrPpChart(){
        const {lang,params,chartConfig,isMoving} = this.props;
        const {chartData,subChartData,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const chartSet = Object.assign({},params,chartConfig,{lang,reportType: 'cp(k)/pp(k)',isShowTooltip: !isMoving});
        const option = chartUtility.setRangeStatisticsChart(chartData,subChartData,chartSet);
        let myChart = this.myChart = echarts.init(this.refs.cpOrPpChart);
        if(myChart){
            myChart.setOption(option);
        }
    }

    requestCpPpReport(){
        const {periodType} = this.props.params || {};
        let period = periodType ? parseInt(periodType,10) : periodType;
        const options = this.setRequestArgs();
        if(!options || !options.timeFrom || !options.timeTo){
            return;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            dimensionRangeStatisticsApi.listDimensionRangeStatistics(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    const updateState = {
                        chartData: body.rangeStatistics
                    };
                    if(period == 16){
                        updateState.subChartData = null;
                        updateState.isLoading = false;
                        updateState.isDataLoaded = true;
                    }
                    this.setState(updateState);
                }
            }).then(() => {
                if(period != 16){
                    this.requestSubCpPpReport();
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

    requestSubCpPpReport() {
        const options = this.setRequestArgs('sub');
        if(!options){
            return null;
        }
        dimensionRangeStatisticsApi.listDimensionRangeStatistics(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    subChartData: body.rangeStatistics,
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
    }

    setRequestArgs(level){
        let {partId,timeFrom,timeTo,subTimeFrom,subTimeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject} = chartUtility.getDateValues(this.props.params || {});
        let options = null;
        if(periodType){
            periodType = parseInt(periodType,10);
        }
        if(reportDurationType){
            reportDurationType = parseInt(reportDurationType,10);
        }
        if(partId && timeFrom && timeTo){
            const rangeName = reportStatType ? reportStatType.toLocaleUpperCase() : reportStatType;
            const ranges = [{
                name: spec + `>${rangeName}`,
                lower: null,
                includeLower: false,
                upper: spec,
                includeUpper: false,
            },{
                name: reject + `>${rangeName}≥` + spec,
                lower: spec || 0,
                includeLower: true,
                upper: reject || 0,
                includeUpper: false,
            },{
                name: `${rangeName}≥` + reject,
                lower: reject || 0,
                includeLower: true,
                upper:  null,
                includeUpper: false,
            }];
            const period = periodType == 16 ? reportDurationType : periodType;
            options = {
                periodType: period,
                functionName: reportStatType,
                ranges: ranges,
                dimensionCategories: directionSelected,
                timeFrom : timeFrom,
                timeTo : timeTo,
                modelId: partId,
                includeTimeTo: true
            };
            if(level == 'sub'){
                options.periodType = periodType == 2 ? 1 : 2;
                options.timeFrom = subTimeFrom;
                options.timeTo = subTimeTo;
            }
        }else{
            this.setState({
                chartData: null,
                subChartData: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: CpOrPpChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});