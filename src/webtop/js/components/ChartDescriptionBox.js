/**
 * Created by benyue.liu on 2016/11/2.
 */
import React, { Component, ProTypes } from 'react';
import * as webtop from '../utilities/webtopUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import { message, Dropdown, Menu } from 'antd';
import ControlChart from './ControlChart';
import CpPpReportChart from './CpPpReportChart';
import HistogramChart from './HistogramChart';
import QualificationRateReportChart from './QualificationRateReportChart';
import SixSigmaChart from './SixSigmaChart';
import SkeletonChart from './SkeletonChart';
import CiiChart from './CiiChart';
import ParetoChart from './ParetoChart';
import TendencyMetricChart from './TendencyMetricsChart';
import CorrelationTrendChart from './CorrelationTrendChart';

class ChartDescriptionBox extends Component {
    render() {
        const { style, lang, chartSet } = this.props;
        const { type } = chartSet || {};
        if (type == 'skeleton') {
            return this.setSkeletonChart();
        } else if (type == 'qualificationRate') {
            return this.setQualificationRateChart();
        } else if (type == 'cii') {
            return this.setCiiChart();
        } else if (type == 'cpCpk') {
            return this.setCpCpkChart();
        } else if (type == 'pareto') {
            return this.setParetoChart();
        } else if (type == 'correlationTrendChart') {
            return this.setCorrelationTrendChart();
        } else if (type == 'sixSigma') {
            return this.setSixSigmaChart();
        } else if (type == 'tendency') {
            return this.setTendencyChart();
        } else if (type == 'histogram') {
            return this.setHistogramChart();
        } else if (type == 'control') {
            return this.setControlChart();
        }
        let chartStyle = {
            height: 400,
        };
        if (style) {
            chartStyle = Object.assign({}, chartStyle, style);
        }
        const noDataStyle = {
            height: '100%',
            width: '100%',
            textAlign: 'center',
            paddingTop: '10%',
        };
        return (
            <div ref="container" style={chartStyle} onClick={this.handleViewChartClick.bind(this)}>
                <div style={noDataStyle}>{lang.noSettingChart}</div>
            </div>
        );
    }

    handleViewChartClick(e) {
        e = e || window.event;
        e.stopPropagation();
        const { data, onClick, chartSet, index } = this.props;
        if (data && onClick) {
            const newChartSet = chartSet ? Object.assign({}, chartSet, { tooltip: true, showXAxis: true }) : { tooltip: true, showXAxis: true };
            const newData = Object.assign({}, data, { chartSet: newChartSet });
            onClick({
                chartData: newData,
                index,
            });
        }
    }

    setNoDataDom() {
        const { style, lang } = this.props;
        let divStyle = {
            height: 400,
        };
        if (style) {
            divStyle = Object.assign({}, divStyle, style);
        }
        const noDataStyle = {
            height: '100%',
            width: '100%',
            textAlign: 'center',
            paddingTop: '10%',
        };
        return (
            <div style={divStyle}>
                <div style={noDataStyle}>{lang.noData}</div>
            </div>
        );
    }

    setSixSigmaChart() {
        const { data, style, animation, chartSet } = this.props;
        const { chartData } = data || {};
        const { statisticPeriodType, showType, showXAxis } = chartSet || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 600,
        };
        if (style) {
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if (!chartData) {
            return this.setNoDataDom();
        }
        let type = statisticPeriodType;
        if (statisticPeriodType == 16 || statisticPeriodType == 'any') {
            type = showType;
        }
        let newChartSet = { showType: type };
        if (chartSet) {
            newChartSet = Object.assign({}, chartSet, { showType: type });
        }
        let grid = {
            top: '5%',
            left: '1%',
            right: '1%',
            bottom: '20%',
            containLabel: true,
        };
        if (showXAxis !== undefined && !showXAxis) {
            grid = {
                top: '15%',
                left: '1%',
                right: '1%',
                bottom: '0',
                containLabel: true,
            };
        }
        return (
            <SixSigmaChart
                chartData={chartData.chartsData}
                subChartData={chartData.subChartsData}
                style={chartStyle}
                animation={animation}
                chartSet={newChartSet}
                grid={grid}
                onClick={this.handleViewChartClick.bind(this)}
            />
        );
    }

    setCorrelationTrendChart() {
        const { data, style, animation, chartSet, lang } = this.props;
        const { chartData } = data || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400,
        };
        if (style) {
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if (!chartData) {
            return this.setNoDataDom();
        }
        return (
            <CorrelationTrendChart
                chartData={chartData}
                style={chartStyle}
                animation={animation}
                chartSet={chartSet}
                onClick={this.handleViewChartClick.bind(this)}
            />
        );
    }

    setParetoChart() {
        const { data, style, animation, chartSet, lang } = this.props;
        const { chartData } = data || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400,
        };
        if (style) {
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if (!chartData) {
            return this.setNoDataDom();
        }

        return (
            <ParetoChart chartData={chartData} style={chartStyle} chartSet={chartSet} animation={animation} onClick={this.handleViewChartClick.bind(this)} />
        );
    }

    setCiiChart() {
        const { data, style, animation, chartSet, lang } = this.props;
        const { chartData } = data || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400,
        };
        if (style) {
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if (!chartData) {
            return this.setNoDataDom();
        }
        return <CiiChart chartData={chartData} animation={animation} style={chartStyle} chartSet={chartSet} onClick={this.handleViewChartClick.bind(this)} />;
    }

    setCpCpkChart() {
        const { data, style, animation, chartSet, lang } = this.props;
        const { chartData } = data || {};
        const { showXAxis, statisticPeriodType, showType } = chartSet || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 600,
        };
        if (style) {
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if (!chartData) {
            return this.setNoDataDom();
        }
        let grid = {
            top: '5%',
            left: '1%',
            right: '1%',
            bottom: '20%',
            containLabel: true,
        };
        if (showXAxis !== undefined && !showXAxis) {
            grid = {
                top: '15%',
                left: '1%',
                right: '1%',
                bottom: '0',
                containLabel: true,
            };
        }
        const chartLabelType = statisticPeriodType == 16 ? showType : statisticPeriodType;
        const chartParams = chartSet ? Object.assign({}, chartSet, { showType: chartLabelType }) : { showType: chartLabelType };
        return (
            <CpPpReportChart
                chartData={chartData.chartsData}
                subChartData={chartData.subChartsData}
                animation={animation}
                style={chartStyle}
                grid={grid}
                chartSet={chartParams}
                onClick={this.handleViewChartClick.bind(this)}
            />
        );
    }

    setSkeletonChart() {
        const { data, style, animation, chartSet } = this.props;
        const { chartData } = data || {};
        if (!chartData) {
            return this.setNoDataDom();
        }
        let skeletonChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 500,
        };
        if (style) {
            skeletonChartStyle = Object.assign({}, skeletonChartStyle, style);
        }
        return (
            <SkeletonChart
                style={skeletonChartStyle}
                isEdit={false}
                chartData={chartData}
                animation={animation}
                chartSet={chartSet}
                onClick={this.handleViewChartClick.bind(this)}
            />
        );
    }

    setQualificationRateChart() {
        const { chartSet, data, animation, style } = this.props;
        const { chartData } = data || {};
        if (!chartData) {
            return this.setNoDataDom();
        }
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 500,
        };
        if (style) {
            chartStyle = Object.assign({}, chartStyle, style);
        }
        return (
            <QualificationRateReportChart
                animation={animation}
                chartData={chartData}
                chartSet={chartSet}
                style={chartStyle}
                onClick={this.handleViewChartClick.bind(this)}
            />
        );
    }

    setHistogramChart() {
        const { data, style, animation, chartSet, lang } = this.props;
        const { chartData } = data || {};
        if (!chartData) {
            return this.setNoDataDom();
        }
        let histogramChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400,
        };
        if (style) {
            histogramChartStyle = Object.assign({}, histogramChartStyle, style);
        }
        return (
            <HistogramChart
                chartData={chartData}
                animation={animation}
                chartSet={chartSet}
                style={histogramChartStyle}
                onClick={this.handleViewChartClick.bind(this)}
            />
        );
    }

    setControlChart() {
        const { data, style, animation, chartSet } = this.props;
        const { chartData } = data || {};
        if (!chartData) {
            return this.setNoDataDom();
        }
        let controlChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 300,
        };
        if (style) {
            controlChartStyle = Object.assign({}, controlChartStyle, style);
        }
        return (
            <ControlChart
                cancelCard={true}
                style={controlChartStyle}
                chartData={chartData}
                chartSet={chartSet}
                animation={animation}
                onClick={this.handleViewChartClick.bind(this)}
            />
        );
    }

    setTendencyChart() {
        const { data, style, animation, chartSet } = this.props;
        const { chartData } = data || {};
        if (!chartData) {
            return this.setNoDataDom();
        }
        let tendencyChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400,
        };
        if (style) {
            tendencyChartStyle = Object.assign({}, tendencyChartStyle, style);
        }
        return (
            <TendencyMetricChart
                chartData={chartData}
                style={tendencyChartStyle}
                chartSet={chartSet}
                animation={animation}
                onClick={this.handleViewChartClick.bind(this)}
            />
        );
    }
}

export default reduxUtility.connectComponent({
    component: ChartDescriptionBox,
    stateProps: ['lang'],
    actionProps: [],
});
