/**
 * Created by jianglei on 2016/4/6.
 */
import React, {Component} from 'react';
import * as chartUtility from '../utilities/chartUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import echarts, {line, bar} from 'echarts';

class CpPpReportChart extends Component {

    render() {
        const {style} =this.props;
        let containerStyle = {
            height: 'calc(100vh - 260px)',
            minHeight: 300
        };
        if(style){
            containerStyle = Object.assign({},containerStyle,style);
        }
        return <div ref="cpPpReportChart" style={containerStyle} onClick={this.handleViewCpPpReportChartClick.bind(this)}></div>
    }

    handleViewCpPpReportChartClick(e){
        const {onClick} = this.props;
        if(onClick){
            onClick(e);
        }
    }

    componentDidMount(){
        this.setChart();
        this.handleWindowResizeListenEvent = () => {
            const myChart = this.myChart;
            if(myChart){
                myChart.resize();
            }
        };
        webtop.addEventHandler('resize',this.handleWindowResizeListenEvent);
    }

    componentWillUnmount(){
        if(this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === "function"){
            webtop.removeEventHandler('resize',this.handleWindowResizeListenEvent);
        }
    }

    componentDidUpdate(nextProps,nextState) {
        const {chartData,chartSet,subChartData} =this.props;
        const {isLabel,showFormatter='percentage',statisticPeriodType} = chartSet || {};
        const nextChartSet = nextProps.chartSet || {};
        let isUpdate = nextProps.subChartData != subChartData ||
            isLabel != nextChartSet.isLabel ||
            nextChartSet.showFormatter != showFormatter;
        if(statisticPeriodType == 16){
            isUpdate = nextProps.chartData != chartData || isUpdate;
        }
        if(isUpdate){
            this.setChart();
        }
        this.myChart && this.myChart.resize();
    }

    setChart(){
        const {chartData,subChartData,lang,chartSet,grid,animation} = this.props;
        const {showFormatter,showType,spec,reject,statisticPeriodType,
            showXAxis,tooltip,reportStatType} = chartSet || {};
        const myChart = this.myChart = echarts.init(this.refs.cpPpReportChart);
        let optionGrid = {
            left: '1%',
            right: '1%',
            bottom: '100px',
            containLabel: true
        };
        if(grid){
            optionGrid = Object.assign({},optionGrid,grid);
        }
        const config = {showFormatter, periodType: showType, reportDurationType: statisticPeriodType, spec, reject,
            reportStatType, lang, reportType: "cp(k)/pp(k)",isShowTooltip: tooltip};
        const options = chartUtility.setRangeStatisticsChart(chartData,subChartData,config);
        if(showXAxis != null){
            options.xAxis.show = showXAxis;
        }
        if(animation != null){
            options.animation = animation;
        }
        options.grid = optionGrid;
        myChart.setOption(options);
    }
}

export default reduxUtility.connectComponent({
    component: CpPpReportChart,
    stateProps: [
        'lang',
    ],
    actionProps: [
        
    ]
});