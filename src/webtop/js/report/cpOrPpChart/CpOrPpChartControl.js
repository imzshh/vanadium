/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as dimensionRangeStatisticsApi from '../../apis/dimensionRangeStatisticsApi';
import echarts, {line, bar} from 'echarts';

class CpOrPpChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            chartData: null,
            subChartData: null
        };
        this.initCpOrPpStyle = {
            width: 600,
            height: 200
        };
    }

    render(){
        const {params,zIndex} = this.props;
        const {style} = params || {};
        const {width,height} = this.initCpOrPpStyle;
        let defaultStyle = {width,height};
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        return (
            <div className="v-cursor-move" style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="cpOrPpChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.cpOrPpChart);
        this.requestCpPpReport();
        this.setCpOrPpChart();
    }

    componentDidUpdate(nextProps,nextState){
        let myChart = this.myChart;
        const {partId,timeType,showFormatter,threshold,directionSelected,reportStatType} = this.props.params || {};
        const {periodType} = timeType || {};
        const {chartData,subChartData} = this.state;
        const nextParams = nextProps.params || {};
        const isUpdateData = nextParams.partId != partId || nextParams.timeType != timeType ||
            nextParams.threshold != threshold || nextParams.directionSelected != directionSelected ||
            nextParams.reportStatType != reportStatType;
        const isUpdateChart = nextParams.showFormatter != showFormatter || chartData != nextState.chartData;
        const isUpdateSubChart = nextParams.showFormatter != showFormatter || subChartData != nextState.subChartData;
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
        const {onSet,params} = this.props;
        const {style} = params || {};
        let initStyle = this.initCpOrPpStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }

    setCpOrPpChart(){
        const {lang,params} = this.props;
        const chartSet = params ? Object.assign({},params,{lang}) : {lang};
        const {chartData,subChartData} = this.state;
        const option = chartUtility.setRangeStatisticsChart(chartData,subChartData,chartSet);
        let myChart = this.myChart;
        if(myChart){
            myChart.setOption(option);
        }
    }

    requestCpPpReport(){
        const {timeType} = this.props.params;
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
        const {partId,timeType,directionSelected,reportStatType,threshold} = this.props.params;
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
