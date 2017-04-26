/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as dimensionRangeStatisticsApi from '../../apis/dimensionRangeStatisticsApi';
import echarts, {line, bar} from 'echarts';

class SixSigmaChartControl extends Component {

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
                <div ref="sixSigmaChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.sixSigmaChart);
        this.requestSixSigmaReport();
        this.setSixSigmaChart();
    }

    componentDidUpdate(nextProps,nextState){
        let myChart = this.myChart;
        const {partId,timeType,showFormatter,threshold} = this.props.params || {};
        const {periodType} = timeType || {};
        const {chartData,subChartData} = this.state;
        const nextParams = nextProps.params || {};
        const isUpdateData = nextParams.partId != partId || nextParams.timeType != timeType ||
            nextParams.threshold != threshold;
        const isUpdateChart = nextParams.showFormatter != showFormatter || chartData != nextState.chartData;
        const isUpdateSubChart = nextParams.showFormatter != showFormatter || subChartData != nextState.subChartData;
        if(isUpdateData){
            this.requestSixSigmaReport();
        }
        if(periodType == 16){
            isUpdateChart && this.setSixSigmaChart();
        }else{
            isUpdateSubChart && this.setSixSigmaChart();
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

    setSixSigmaChart(){
        const {lang,params} = this.props;
        const chartSet = params ? Object.assign({},params,{lang,reportStatType: '6σ'}) : {lang,reportStatType: '6σ'};
        const {chartData,subChartData} = this.state;
        const option = chartUtility.setRangeStatisticsChart(chartData,subChartData,chartSet);
        let myChart = this.myChart;
        if(myChart){
            myChart.setOption(option);
        }
    }

    requestSixSigmaReport(){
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
                this.requestSubSixSigmaReport();
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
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
        const {partId,timeType,threshold} = this.props.params;
        const {timeFrom,timeTo,subTimeFrom,subTimeTo,periodType,reportDurationType} = timeType || {};
        const {spec,reject} = threshold || {};
        let options = null;
        if(partId){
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