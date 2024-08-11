/**
 * Created by Administrator on 2016/6/3 0003.
 */
import React, { Component } from 'react';
import * as chartUtility from '../utilities/chartUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as rendererUtility from '../utilities/rendererUtility';
import * as webtop from '../utilities/webtopUtility';

class SixSigmaChart extends Component {
    render() {
        const { style } = this.props;
        let divHeight = {
            height: 'calc(100vh - 260px)',
            minHeight: 300,
        };
        if (style) {
            divHeight = Object.assign({}, divHeight, style);
        }
        return <div ref="sixSigma" style={divHeight} onClick={this.handleViewSixSigmaChartClick.bind(this)}></div>;
    }

    componentDidMount() {
        this.getSixSigmaChart();
        this.handleWindowResizeListenEvent = () => {
            const myChart = this.myChart;
            if (myChart) {
                myChart.resize();
            }
        };
        webtop.addEventHandler('resize', this.handleWindowResizeListenEvent);
    }

    componentWillUnmount() {
        if (this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === 'function') {
            webtop.removeEventHandler('resize', this.handleWindowResizeListenEvent);
        }
    }

    componentDidUpdate(nextProps) {
        const { chartSet, subChartData, chartData } = this.props;
        const { statisticPeriodType, showFormatter } = chartSet || {};
        const nextChartSet = nextProps.chartSet || {};
        let isUpdate = nextProps.subChartData != subChartData || nextChartSet.showFormatter != showFormatter;
        if (statisticPeriodType == 16 || statisticPeriodType == 'any') {
            isUpdate = nextProps.chartData != chartData || isUpdate;
        }
        if (isUpdate) {
            this.getSixSigmaChart();
        }
        this.myChart && this.myChart.resize();
    }

    handleViewSixSigmaChartClick(e) {
        const { onClick } = this.props;
        if (onClick) {
            onClick(e);
        }
    }

    getSixSigmaChart() {
        const { chartData, subChartData, lang, animation, chartSet, grid } = this.props;
        const { showFormatter = 'percentage', showType, sixSigmaSpec, sixSigmaReject, showXAxis, tooltip, statisticPeriodType } = chartSet || {};
        const myChart = (this.myChart = rendererUtility.renderChart(this.refs.sixSigma, 'canvas'));
        let optionGrid = {
            left: 5,
            right: 5,
            bottom: 5,
            containLabel: true,
        };
        if (grid) {
            optionGrid = Object.assign({}, optionGrid, grid);
        }
        const config = {
            showFormatter,
            periodType: showType,
            reportDurationType: statisticPeriodType,
            spec: sixSigmaSpec,
            reject: sixSigmaReject,
            reportStatType: '6σ',
            lang,
            reportType: '6σ',
            isShowTooltip: tooltip,
        };
        const options = chartUtility.setRangeStatisticsChart(chartData, subChartData, config);
        options.xAxis.axisLabel.textStyle.fontSize = 12;
        if (showXAxis != null) {
            options.xAxis.show = showXAxis;
        }
        if (animation != null) {
            options.animation = animation;
        }
        options.grid = optionGrid;
        myChart.setOption(options);
    }
}

export default reduxUtility.connectComponent({
    component: SixSigmaChart,
    stateProps: ['lang'],
    actionProps: [],
});
