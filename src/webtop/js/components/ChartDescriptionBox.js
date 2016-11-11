/**
 * Created by benyue.liu on 2016/11/2.
 */
import React, {Component, ProTypes} from  'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import {message,Dropdown,Menu} from 'antd';
import ControlChart from './ControlChart';
import CpPpReportChart from './CpPpReportChart';
import HistogramChart from './HistogramChart';
import QualificationRateReportChart from './QualificationRateReportChart';
import SixSigmaChart from './SixSigmaChart';
import SkeletonChart from './SkeletonChart';
import CiiChart from './CiiChart';
import ParetoChart from './ParetoChart';
import TendencyMetricChart from './TendencyMetricsChart';

class ChartDescriptionBox extends Component {

    render(){
        const {style,lang,chartSet} = this.props;
        const {type} = chartSet || {};
        if(type == 'skeleton'){
            return this.setSkeletonChart();
        }else if(type == 'qualificationRate'){
            return this.setQualificationRateChart();
        }else if(type == 'cii'){
            return this.setCiiChart();
        }else if(type == 'cpCpk'){
            return this.setCpCpkChart();
        }else if(type == 'pareto'){
            return this.setParetoChart();
        }else if(type == 'correlationTrendChart'){
            return this.setCorrelationTrendChart();
        }else if(type == 'sixSigma'){
            return this.setSixSigmaChart();
        }else if(type == 'tendency'){
            return this.setTendencyChart();
        }else if(type == 'histogram'){
            return this.setHistogramChart();
        }else if(type == 'control'){
            return this.setControlChart();
        }
        let chartStyle = {
            height:400
        };
        if(style) {
            chartStyle = Object.assign({}, chartStyle, style);
        }
        const noDataStyle = {
            height: '100%',
            width: '100%',
            textAlign: 'center',
            paddingTop: '10%'
        };
        return <div ref="container" style={chartStyle} onClick={this.handleViewChartClick.bind(this)}>
                    <div style={noDataStyle}>{lang.noSettingChart}</div>
                </div>

    }

    handleViewChartClick(e){
        e = e || window.event;
        e.stopPropagation();
        const {data,onClick,chartSet,index} = this.props;
        if(data && onClick){
            const newChartSet = chartSet ? Object.assign({},chartSet,{tooltip: true,showXAxis: true}) : {tooltip: true,showXAxis:true};
            const newData = Object.assign({},data,{chartSet:newChartSet});
            onClick({
                chartData:newData,
                index,
            });
        }
    }

    setNoDataDom(){
        const {style,lang} = this.props;
        let divStyle = {
            height:400
        };
        if(style) {
            divStyle = Object.assign({}, divStyle, style);
        }
        const noDataStyle = {
            height: '100%',
            width: '100%',
            textAlign: 'center',
            paddingTop: '10%'
        };
        return <div style={divStyle}>
            <div style={noDataStyle}>{lang.noData}</div>
        </div>;
    }

    setSixSigmaChart(){
        const {data,style,animation,chartSet,lang} =this.props;
        const {chartData} = data || {};
        const {showFormatter,statisticPeriodType,showType,sixSigmaSpec,sixSigmaReject,showXAxis} = chartSet || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 600
        };
        if(style){
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if(!chartData){
            return this.setNoDataDom();
        }
        let type = statisticPeriodType;
        if(statisticPeriodType == 16 || statisticPeriodType == 'any'){
            type = showType;
        }
        let grid = {
            top: '5%',
            left: '1%',
            right: '1%',
            bottom: '18%',
            containLabel: true
        };
        if(showXAxis !== undefined && !showXAxis){
            grid = {
                top: '15%',
                left: '1%',
                right: '1%',
                bottom: '0',
                containLabel: true
            };
        }
        return <SixSigmaChart lang={lang} data={chartData.chartsData} subData={chartData.subChartsData} showFormatter={showFormatter} showType={type} style={chartStyle}
                              animation={animation} statisticPeriodType={statisticPeriodType} sixSigmaSpec={sixSigmaSpec} sixSigmaReject={sixSigmaReject} chartSet={chartSet}
                              grid={grid} onClick={this.handleViewChartClick.bind(this)}/>;
    }

    setCorrelationTrendChart(){
        const {data,style,animation,chartSet,lang} =this.props;
        const {chartData} = data || {};
        const {isShowEmpty} = chartSet || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400
        };
        if(style){
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if(!chartData){
            return this.setNoDataDom();
        }
        return <CorrelationTrendChart data={chartData} style={chartStyle} animation={animation} isShowEmpty={isShowEmpty} chartSet={chartSet}
                                      onClick={this.handleViewChartClick.bind(this)}/>;
    }

    setParetoChart(){
        const {data,style,animation,chartSet,lang} =this.props;
        const {chartData} = data || {};
        const {orderByDesc,statisticType} = chartSet || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400
        };
        if(style){
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if(!chartData || !chartData.length){
            return this.setNoDataDom();
        }

        return <ParetoChart paretoItems={chartData} chartType={statisticType} isSpin={true} style={chartStyle}
                         paretoSetting={chartSet} lang={lang} animation={animation}
                         orderByDesc={orderByDesc} onClick={this.handleViewChartClick.bind(this)}/>;
    }

    setCiiChart(){
        const {data,style,animation,chartSet,lang} =this.props;
        const {chartData} = data  || {};
        const {targetLineValue} = chartSet || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400
        };
        if(style){
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if(!chartData || !chartData.length){
            return this.setNoDataDom();
        }
        return <CiiChart ciiStatistics={chartData} lang={lang} animation={animation} style={chartStyle} targetLineValue={targetLineValue}
                         chartSet={chartSet} onClick={this.handleViewChartClick.bind(this)}/>;
    }

    setCpCpkChart(){
        const {data,style,animation,chartSet,lang} =this.props;
        const {chartData} = data  || {};
        const {reportStatType,isLabel,stackedBarDisplayType,showXAxis} = chartSet || {};
        let chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400
        };
        if(style){
            chartStyle = Object.assign({}, chartStyle, style);
        }
        if(!chartData){
            return this.setNoDataDom();
        }
        let grid = {
            top: '8%',
            left: '1%',
            right: '1%',
            bottom: '1.5%',
            containLabel: true
        };
        if(showXAxis !== undefined && !showXAxis){
            grid = {
                top: '15%',
                left: '1%',
                right: '1%',
                bottom: '1.5%',
                containLabel: true
            };
        }
        return <CpPpReportChart reportChartData={chartData} animation={animation} reportStatType={reportStatType} isLabel={isLabel} style={chartStyle}
                                grid={grid} chartSet={chartSet} stackedBarDisplayType={stackedBarDisplayType} lang={lang} onClick={this.handleViewChartClick.bind(this)}/>;
    }

    setSkeletonChart(){
        const {data,style,animation,chartSet} =this.props;
        const {chartData} = data  || {};
        const {deviationScaleTimes,backgroundImageBase64Data,features} = chartSet || {};
        if(!chartData){
            return this.setNoDataDom();
        }
        let skeletonChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 500
        };
        if(style){
            skeletonChartStyle = Object.assign({}, skeletonChartStyle, style);
        }
        return <SkeletonChart style={skeletonChartStyle} isEdit={false} deviationScaleTimes={deviationScaleTimes || 100} metricSet={chartData}
                              features={features || []} imgData={backgroundImageBase64Data || ''} animation={animation} chartSet={chartSet}
                              onClick={this.handleViewChartClick.bind(this)}/>
    }

    setQualificationRateChart(){
        const {lang,chartSet,data,animation} = this.props;
        const {chartData} = data  || {};
        if(!chartData){
            return this.setNoDataDom();
        }
        let showType = 'number',reportGroupType = 'cycle';
        if(chartSet){
            showType = chartSet.showType;
            reportGroupType = chartSet.reportGroupType;
        }
        return <QualificationRateReportChart lang={lang} animation={animation} reportGroupType={reportGroupType} qualityStatistics={chartData} data={chartSet}
                                             showType={showType} onClick={this.handleViewChartClick.bind(this)}/>
    }

    setHistogramChart(){
        const {data,style,animation,chartSet,lang} =this.props;
        const {chartData} = data  || {};
        if(!chartData){
            return this.setNoDataDom();
        }
        let histogramChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400
        };
        if(style){
            histogramChartStyle = Object.assign({}, histogramChartStyle, style);
        }
        return <HistogramChart histogramData={chartData} animation={animation} lang={lang} chartSet={chartSet}
                               style={histogramChartStyle} onClick={this.handleViewChartClick.bind(this)}/>;
    }

    setControlChart(){
        const {data,style,animation,chartSet,lang} =this.props;
        const {chartData} = data  || {};
        const {timeFrom,timeTo,codes,limit,controlChartModes,subGroupCapacity,modelId,dimensionId} = chartSet || {};
        if(!chartData){
            return this.setNoDataDom();
        }
        let controlChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 300
        };
        if(style){
            controlChartStyle = Object.assign({}, controlChartStyle, style);
        }
        const sampleSettings = {timeFrom,timeTo,codes,limit};
        return <ControlChart pointId={dimensionId}  partId={modelId} controlChartModes={controlChartModes} subGroupCapacity={subGroupCapacity}
                             cancelCard={true} style={controlChartStyle} sampleSettings={sampleSettings} lang={lang} data={chartData}
                             animation={animation} onClick={this.handleViewChartClick.bind(this)}/>;
    }

    setTendencyChart(){
        const {data,style,animation,chartSet,lang} =this.props;
        const {chartData} = data  || {};
        const {chartType,valueType,isShowNullValue} = chartSet || {};
        if(!chartData){
            return this.setNoDataDom();
        }
        let tendencyChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 400
        };
        if(style){
            tendencyChartStyle = Object.assign({}, tendencyChartStyle, style);
        }
        return <TendencyMetricChart metricSet={chartData} chartType={chartType} valueType={valueType} style={tendencyChartStyle} chartSet={chartSet}
            lang={lang} animation={animation} isShowNullValue={isShowNullValue} onClick={this.handleViewChartClick.bind(this)}/>
    }
}

export default reduxUtility.connectComponent({
    component: ChartDescriptionBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});