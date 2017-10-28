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
            isLoading: false
        };
    }

    render(){
        const {params,chartConfig,componentState,lang,dataSource} = this.props;

        if(componentState == 'archived'){
            return null;
        }

        const {chartData} = dataSource || {};
        const {isLoading} = this.state;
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
        const {onLoaded,componentState,dataStatus} = this.props;
        if(componentState != "archived"){
            this.myChart = echarts.init(this.refs.cpOrPpChart);
        }
        
        if(dataStatus != null && dataStatus != 100){

            if(componentState != "archived"){
                this.setCpOrPpChart();
            }

            if(componentState  == "export" || componentState  == "archived"){
                onLoaded && onLoaded();
            }
            return;
        }
        this.requestCpPpReport();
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
        const {onLoaded,componentState,params,chartConfig,isMoving,dataSource,dataStatus,directionSelected} = this.props;
        const {chartData,subChartData} = dataSource || {};
        const nextDataSource = nextProps.dataSource || {};
        const {periodType} = params || {};
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params) || !this.isEqualDirectionSelected(directionSelected,nextProps.directionSelected);
        if(isUpdateData){
            this.requestCpPpReport();
        }

        if(componentState != "archived"){
            const isUpdateChart = chartData != nextDataSource.chartData || isMoving != nextProps.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
            const isUpdateSubChart = subChartData != nextDataSource.subChartData || isMoving != nextProps.isMoving ||
                !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);

            if(isMoving != nextProps.isMoving){
                this.myChart = echarts.init(this.refs.cpOrPpChart);
            }
            
            let period = periodType ? parseInt(periodType,10) : periodType;
            if(period == 16){
                isUpdateChart && this.setCpOrPpChart();
            }else{
                isUpdateSubChart && this.setCpOrPpChart();
            }
            this.myChart && this.myChart.resize();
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

    isEqualDirectionSelected(directionSelected,nextDirectionSelected){
        let isEqual = true;
        if(!directionSelected && !nextDirectionSelected){
            return isEqual;
        }
        if(objectUtility.isArray(directionSelected) && objectUtility.isArray(nextDirectionSelected)){
            if(directionSelected.length == nextDirectionSelected.length){
                directionSelected.forEach(item => {
                    if(nextDirectionSelected.indexOf(item) == -1){
                        isEqual = false;
                    }
                });
            }else {
                isEqual = false;
            }
        }else{
            isEqual = directionSelected == nextDirectionSelected;
        }
        return isEqual;
    }

    setCpOrPpChart(){
        const {lang,params,chartConfig,isMoving,dataSource} = this.props;
        const {isLoading} = this.state;
        const {chartData,subChartData} = dataSource || {};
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
        const {onDataRequest,setError} = this.props;
        const {periodType} = this.props.params || {};
        let period = periodType ? parseInt(periodType,10) : periodType;
        const options = this.setRequestArgs();
        if(!options || !options.timeFrom || !options.timeTo){
            onDataRequest && onDataRequest(null,600);
            return;
        }
        onDataRequest && onDataRequest(null,100);
        let chartData = null;
        dimensionRangeStatisticsApi.listDimensionRangeStatistics(options).then(({request,body}) => {
            if(this.isMountedFlag){
                if(period == 16){
                    const updateState = {
                        chartData: body.rangeStatistics,
                        subChartData: null
                    };
                    onDataRequest && onDataRequest(updateState,200);
                }else{
                    chartData = body.rangeStatistics;
                }
            }
        }).then(() => {
            if(period != 16){
                this.requestSubCpPpReport(chartData);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(null,400);
                setError(err);
            }
        });
    }

    requestSubCpPpReport(chartData) {
        const {onDataRequest,setError} = this.props;
        const options = this.setRequestArgs('sub');
        if(!options){
            onDataRequest && onDataRequest(null,600);
            return null;
        }
        dimensionRangeStatisticsApi.listDimensionRangeStatistics(options).then(({request,body}) => {
            if(this.isMountedFlag){
                const updateState = {
                    chartData: chartData,
                    subChartData: body.rangeStatistics
                };
                onDataRequest && onDataRequest(updateState,200);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(null,400);
                setError(err);
            }
        });
    }

    setRequestArgs(level){
        const {directionSelected} = this.props;
        let {partId,timeFrom,timeTo,subTimeFrom,subTimeTo,periodType,reportDurationType,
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