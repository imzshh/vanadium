/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as dimensionRangeStatisticsApi from '../../apis/dimensionRangeStatisticsApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class CpOrPpChartControl extends Component {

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
        const {component,zIndex,componentState,lang} = this.props;
        const {isLoading,chartData} = this.state;
        const {top,left,width,height,partId,timeFrom,timeTo} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading || !chartData ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!(timeFrom && timeTo)){
            subTitle = lang.noTimeIntervalIsSet;
        }
        if(!partId){
            subTitle = lang.noSelectedPart;
        }
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <div ref="cpOrPpChart" className='v-report-chart'></div>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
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
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        const {periodType} = objectUtility.integratedReportComponentData(this.props);
        const {chartData,subChartData,isDataLoaded} = this.state;
        const isUpdateData = nextProps.component !=  component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
        const isUpdateChart = chartData != nextState.chartData;
        const isUpdateSubChart = subChartData != nextState.subChartData;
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

    handleSelectCurrentComponent(){
        const {component,index,onSet} = this.props;
        onSet && onSet(component,index);
    }

    setCpOrPpChart(){
        const {lang} = this.props;
        const {chartData,subChartData,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const componentValues = objectUtility.integratedReportComponentData(this.props);
        const chartSet = componentValues ? Object.assign({},componentValues,{lang}) : {lang};
        const option = chartUtility.setRangeStatisticsChart(chartData,subChartData,chartSet);
        let myChart = this.myChart = echarts.init(this.refs.cpOrPpChart);
        if(myChart){
            myChart.setOption(option);
        }
    }

    requestCpPpReport(){
        const {periodType} = objectUtility.integratedReportComponentData(this.props);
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
                    this.setState({
                        chartData: body.rangeStatistics
                    });
                    if(period == 16){
                        this.setState({
                            subChartData:null,
                            isLoading: false,
                            isDataLoaded: true
                        });
                    }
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
        const componentValues = objectUtility.integratedReportComponentData(this.props);
        let {partId,timeFrom,timeTo,subTimeFrom,subTimeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject} = chartUtility.getDateValues(componentValues);
        let options = null;
        if(periodType){
            periodType = parseInt(periodType,10);
        }
        if(reportDurationType){
            reportDurationType = parseInt(reportDurationType,10);
        }
        if(partId && ((timeFrom && timeTo) || limit)){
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
    component: CpOrPpChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
