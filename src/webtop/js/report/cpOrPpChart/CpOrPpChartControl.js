/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as dimensionRangeStatisticsApi from '../../apis/dimensionRangeStatisticsApi';
import echarts, {line, bar} from 'echarts';

function integratedCpOrPpChartData(component) {
    const {componentConfig} = component;
    const {top,left,width,height,partId,threshold,timeType,reportStatType,directionSelected,showFormatter} = componentConfig || {};
    const initTimeType = {
        timeFrom: '',
        timeTo: '',
        showType: '1',
        periodType: 2
    };
    const initThreshold = {
        spec: 3,
        reject: 4
    };
    const cpOrPpChartConfig = {
        top,
        left,
        width: width || 600,
        height: height || 200,
        partId: partId || '',
        showFormatter: showFormatter || 'percentage',
        reportStatType: reportStatType || 'Cp',
        directionSelected: directionSelected || ['x','y','z'],
        timeType: timeType ? Object.assign({},initTimeType,timeType) : initTimeType,
        threshold: threshold ? Object.assign({},initThreshold,threshold) : initThreshold,
    };
    return Object.assign({},component,{componentConfig: cpOrPpChartConfig});
}

class CpOrPpChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            chartData: null,
            subChartData: null
        };
    }

    render(){
        const {component,zIndex,componentState} = this.props;
        const {componentConfig} = integratedCpOrPpChartData(component);
        const {top,left,width,height} = componentConfig || {};
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="cpOrPpChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.cpOrPpChart);
        const {component,index,componentState,onInitSet} = this.props;
        if(componentState != 'view'){
            const data = integratedCpOrPpChartData(component);
            onInitSet && onInitSet(data,index);
        }
        this.requestCpPpReport();
    }

    componentDidUpdate(nextProps,nextState){
        let myChart = this.myChart;
        const {componentConfig} = this.props.component || {};
        const {partId,timeType,showFormatter,threshold,directionSelected,reportStatType} = componentConfig || {};
        const {periodType} = timeType || {};
        const {chartData,subChartData} = this.state;
        const nextConfig = nextProps.component && nextProps.component.componentConfig;
        const isUpdateData = nextConfig.partId != partId || !objectUtility.isEqualObj(nextConfig.timeType,timeType) ||
            !objectUtility.isEqualObj(nextConfig.threshold,threshold) || nextConfig.directionSelected != directionSelected ||
            nextConfig.reportStatType != reportStatType;
        const isUpdateChart = nextConfig.showFormatter != showFormatter || chartData != nextState.chartData;
        const isUpdateSubChart = nextConfig.showFormatter != showFormatter || subChartData != nextState.subChartData;
        if(isUpdateData){
            this.requestCpPpReport();
        }
        if(periodType == 16){
            isUpdateChart && this.setCpOrPpChart();
        }else{
            isUpdateSubChart && this.setCpOrPpChart();
        }
        myChart && myChart.resize();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {component,index,onSet} = this.props;
        const data = integratedCpOrPpChartData(component);
        onSet && onSet(data,index);
    }

    setCpOrPpChart(){
        const {lang,component} = this.props;
        const {componentConfig} = component || {};
        const chartSet = componentConfig ? Object.assign({},componentConfig,{lang}) : {lang};
        const {chartData,subChartData} = this.state;
        const option = chartUtility.setRangeStatisticsChart(chartData,subChartData,chartSet);
        let myChart = this.myChart;
        if(myChart){
            myChart.setOption(option);
        }
    }

    requestCpPpReport(){
        const {componentConfig} = this.props.component || {};
        const {timeType} = componentConfig || {};
        const {periodType} = timeType || {};
        const options = this.setRequestArgs();
        if(!options || !options.timeFrom || !options.timeTo){
            return;
        }
        dimensionRangeStatisticsApi.listDimensionRangeStatistics(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    chartData: body.rangeStatistics
                });
                if(periodType == 16){
                    this.setState({
                        subChartData:null
                    });
                }
            }
        }).then(() => {
            if(periodType != 16){
                this.requestSubCpPpReport();
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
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
                    subChartData: body.rangeStatistics
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }

    setRequestArgs(level){
        const {componentConfig} = this.props.component || {};
        const {partId,timeType,directionSelected,reportStatType,threshold} = componentConfig || {};
        const {timeFrom,timeTo,subTimeFrom,subTimeTo,periodType,reportDurationType} = timeType || {};
        const {spec,reject} = threshold || {};
        let options = null;
        if(partId){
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
