/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';

class TendencyChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false,
            tendencyMetrics: null
        }
    }

    render(){
        const {params,zIndex} = this.props;
        const {style} = params || {};
        let defaultStyle = {
            width: 600,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,style,{zIndex: zIndex});
        }
        return (
            <div className="v-cursor-move" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="tendencyChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.tendencyChart);
        this.setHistogramChart();
    }

    componentDidUpdate(nextProps){
        this.setHistogramChart();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,params} = this.props;
        const {style} = params || {};
        let defaultStyle = {
            width: 600,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        onSet && onSet(defaultStyle);
    }

    setHistogramChart(){
        const {lang} = this.props;
        const option = {
            animation: false,
            tooltip: {
                trigger: 'axis'
            },
            grid: {
                top: '10px',
                left: '1%',
                right: '1%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: [1,2,3,4,5],
                boundaryGap: ['5%', '5%']
            },
            yAxis:{
                type: 'value',
                boundaryGap: ['5%', '5%'],
                min: 0
            },
            series: [
                {
                    name: lang.amount,
                    type: 'line',
                    stack: 'report',
                    data: [20,9,18,31,12]
                },
            ]
        };
        let myChart = this.myChart;
        if(!myChart){
            myChart = echarts.init(this.refs.tendencyChart);
        }
        if(myChart){
            myChart.setOption(option);
            myChart.resize();
        }
    }

    listMetricsRequest(){
        const options = this.setRequestArgs();
        if(!options){
            const {lang} = this.props;
        }
        metricSetApi.getDimensionMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    tendencyMetrics: body.metricSet,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
        });
    }

    setRequestArgs(){
        const {pointId} = this.props.params;
        let options = null;
        if(pointId){
            const {sampleFormData} = this.state;
            options = {
                timeFrom: sampleFormData.timeFrom,
                timeTo: sampleFormData.timeTo,
                codes: sampleFormData.codes,
                limit: sampleFormData.limit,
                dimensionIds: [parseInt(pointId,10)],
                includeDimensionStatistic: true
            };
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: TendencyChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});