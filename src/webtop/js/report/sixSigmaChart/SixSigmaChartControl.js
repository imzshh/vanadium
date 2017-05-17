/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as dimensionRangeStatisticsApi from '../../apis/dimensionRangeStatisticsApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class SixSigmaChartControl extends Component {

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
                <div ref="sixSigmaChart" className='v-report-chart'/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!chartData && !isLoading} title={lang.sixSigmaReport} subTitle={subTitle}/>
                <div ref="sixSigmaChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.sixSigmaChart);
        this.requestSixSigmaReport();
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        let {periodType} = objectUtility.integratedReportComponentData(this.props);
        if(periodType){
            periodType = parseInt(periodType,10);
        }
        const {chartData,subChartData,isDataLoaded} = this.state;
        const isUpdateData = this.props.component != nextProps.component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
        const isUpdateChart = chartData != nextState.chartData;
        const isUpdateSubChart = subChartData != nextState.subChartData;
        if(isUpdateData){
            this.requestSixSigmaReport();
        }
        if(periodType == 16){
            isUpdateChart && this.setSixSigmaChart();
        }else{
            isUpdateSubChart && this.setSixSigmaChart();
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
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }

    setSixSigmaChart(){
        const {lang,component} = this.props;
        const {chartData,subChartData,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const componentValues = objectUtility.integratedReportComponentData(this.props);
        const chartSet = componentValues ? Object.assign({},componentValues,{lang,reportStatType: '6σ'}) : {lang,reportStatType: '6σ'};
        const option = chartUtility.setRangeStatisticsChart(chartData,subChartData,chartSet);
        let myChart = this.myChart = echarts.init(this.refs.sixSigmaChart);
        if(myChart){
            myChart.setOption(option);
        }
    }

    requestSixSigmaReport(){
        let {periodType} = objectUtility.integratedReportComponentData(this.props);
        if(periodType){
            periodType = parseInt(periodType,10);
        }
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
                    if(periodType == 16){
                        this.setState({
                            subChartData:null,
                            isLoading: false,
                            isDataLoaded: true
                        });
                    }
                }
            }).then(() => {
                if(periodType != 16){
                    this.requestSubSixSigmaReport();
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

    requestSubSixSigmaReport() {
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
        let {partId,timeFrom,timeTo,subTimeFrom,subTimeTo,periodType,reportDurationType,spec,reject} = chartUtility.getDateValues(componentValues);
        let options = null;
        if(periodType){
            periodType = parseInt(periodType,10);
        }
        if(reportDurationType){
            reportDurationType = parseInt(reportDurationType,10);
        }
        if(partId && ((timeFrom && timeTo) || limit)){
            const ranges = [{
                name: spec + `>6σ`,
                lower: null,
                includeLower: false,
                upper: spec,
                includeUpper: false,
            },{
                name: reject + `>6σ≥` + spec,
                lower: spec || 0,
                includeLower: true,
                upper: reject || 0,
                includeUpper: false,
            },{
                name: `6σ≥` + reject,
                lower: reject || 0,
                includeLower: true,
                upper:  null,
                includeUpper: false,
            }];
            const period = periodType == 16 ? reportDurationType : periodType;
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                modelId: partId,
                periodType: period,
                functionName: 'SixSigma',
                dimensionCategories: [],
                ranges: ranges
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
    component: SixSigmaChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});