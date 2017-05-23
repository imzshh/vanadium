/**
 * Created by Administrator on 2016-7-20.
 */
import React, {Component, ProTypes} from  'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {message,Dropdown,Menu} from 'antd';
import {Link} from 'react-router';

class PointDetailsChart extends Component {

    render(){
        const {style,pointId,data,lang,url,settings,statisticParams} = this.props;
        let cpLower = 1,cpUpper = 1.33,ppLower = 1,ppUpper = 1.33,ppkLower = 1,ppkUpper = 1.33,sixSigmaLower = 2,sixSigmaUpper = 3,
            cpkLower = 1,cpkUpper = 1.33;
        let pointName = '',specLower = '-',specUpper = '-',average = '-',cp = '-',cpk = '-',pp = '-',ppk = '-',sixSigma = '-',range = '-',percentageInSpec = '-';
        let ulChildren = [],ulChildrenValue = [],topHtml = '';
        if(data){
            if(settings && settings.length){
                settings.forEach(setting => {
                    if(setting.value){
                        if(setting.name == 'cpLower'){
                            cpLower = parseFloat(setting.value);
                        }else if(setting.name == 'cpUpper'){
                            cpUpper = parseFloat(setting.value);
                        }else if(setting.name == 'ppLower'){
                            ppLower = parseFloat(setting.value);
                        }else if(setting.name == 'ppUpper'){
                            ppUpper = parseFloat(setting.value);
                        }else if(setting.name == 'ppkLower'){
                            ppkLower = parseFloat(setting.value);
                        }else if(setting.name == 'ppkUpper'){
                            ppkUpper = parseFloat(setting.value);
                        }else if(setting.name == 'sixSigmaLower'){
                            sixSigmaLower = parseFloat(setting.value);
                        }else if(setting.name == 'sixSigmaUpper'){
                            sixSigmaUpper = parseFloat(setting.value);
                        }else if(setting.name == 'cpkLower'){
                            cpkLower = parseFloat(setting.value);
                        }else if(setting.name == 'cpkUpper'){
                            cpkUpper = parseFloat(setting.value);
                        }
                    }
                });
            }
            const {dimensions} = data;
            dimensions && dimensions.forEach(dimension => {
                if(dimension.id == pointId){
                    pointName = dimension.name;
                    const {tolerances,statistic} = dimension;
                    average = (statistic.average || statistic.average === 0) ? parseFloat(statistic.average).toFixed(2) : '-';
                    cp = (statistic.cp || statistic.cp === 0) ? parseFloat(statistic.cp).toFixed(2) : '-';
                    cpk = (statistic.cpk || statistic.cpk === 0) ? parseFloat(statistic.cpk).toFixed(2) : '-';
                    pp = (statistic.pp || statistic.pp === 0) ? parseFloat(statistic.pp).toFixed(2) : '-';
                    ppk = (statistic.ppk || statistic.ppk === 0) ? parseFloat(statistic.ppk).toFixed(2) : '-';
                    sixSigma = (statistic.sixSigma || statistic.sixSigma === 0) ? parseFloat(statistic.sixSigma).toFixed(2) : '-';
                    range = (statistic.range || statistic.range === 0) ? parseFloat(statistic.range).toFixed(2) : '-';
                    percentageInSpec = (statistic.percentageInSpec || statistic.percentageInSpec === 0) ? parseFloat(statistic.percentageInSpec).toFixed(2) : '-';
                    tolerances.forEach(tolerance => {
                        if(tolerance.code == 'SpecLower'){
                            specLower = (tolerance.value || tolerance.value === 0) ? parseFloat(tolerance.value).toFixed(2) : '-';
                        }else if(tolerance.code == 'SpecUpper'){
                            specUpper = (tolerance.value || tolerance.value === 0) ? parseFloat(tolerance.value).toFixed(2) : '-';
                        }
                    });
                    topHtml = <ul className='v-pointchart-top-ul'>
                        <li>{specLower}</li>
                        <li>AV:{average}</li>
                        <li>{specUpper}</li>
                    </ul>;

                    if(statisticParams){
                        statisticParams.forEach((param,index) => {
                            let name = param;
                            let itemBackgroundColor = '';
                            let itemValue = '';
                            if(param == 'CP'){
                                let cpValue = parseFloat(statistic.cp);
                                itemBackgroundColor = this.getBackgroundColor(cpValue,cpLower,cpUpper,'bigger');
                                itemValue = cp;
                            }else if(param == 'CPK'){
                                let cpkValue = parseFloat(statistic.cpk);
                                itemBackgroundColor = this.getBackgroundColor(cpkValue,cpkLower,cpkUpper,'bigger');
                                itemValue = cpk;
                            }else if(param == 'PP'){
                                let ppValue = parseFloat(statistic.pp);
                                itemBackgroundColor = this.getBackgroundColor(ppValue,ppLower,ppUpper,'bigger');
                                itemValue = pp;
                            }else if(param == 'PPK'){
                                let ppkValue = parseFloat(statistic.ppk);
                                itemBackgroundColor = this.getBackgroundColor(ppkValue,ppkLower,ppkUpper,'bigger');
                                itemValue = ppk;
                            }else if(param == 'sixSigma'){
                                name = '6σ';
                                let sixSigmaValue = parseFloat(statistic.sixSigma);
                                itemBackgroundColor = this.getBackgroundColor(sixSigmaValue,sixSigmaLower,sixSigmaUpper);
                                itemValue = sixSigma;
                            }else if(param == 'RNG'){
                                itemValue = range;
                            }else if(param == 'LST'){
                                let lastBuildData = this.getLastBuild();
                                if(lastBuildData){
                                    itemBackgroundColor = lastBuildData.itemStyle;
                                    itemValue = lastBuildData.value || lastBuildData.value === 0 ? parseFloat(lastBuildData.value).toFixed(2) : '-';
                                }else{
                                    itemValue = '-';
                                }
                            }else if(param == 'ACC'){
                                itemValue = percentageInSpec;
                            }
                            let liItem = <li key={param}><div className="v-li-children-content"  style={{backgroundColor: itemBackgroundColor}}>{name}</div></li>;
                            let liItemValue = <li key={index}><div className="v-li-children-content">{itemValue}</div></li>;
                            ulChildren.push(liItem);
                            ulChildrenValue.push(liItemValue);
                        });
                    }
                }
            });
        }

        let menu = <Menu></Menu>;

        if(url && pointId){
            let tendencyUrl = url + `/points/${pointId}/tendency`;
            let histogramUrl = url + `/points/${pointId}/histogram`;
            let controlChartUrl = url + `/points/${pointId}/controlChart`;
            menu = <Menu>
                <Menu.Item key="0">
                    <Link to={tendencyUrl}>{lang.tendencyChart}</Link>
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item key="1">
                    <Link to={histogramUrl}>{lang.histogramChart}</Link>
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item key="3">
                    <Link to={controlChartUrl}>{lang.controlChart}</Link>
                </Menu.Item>
            </Menu>;
        }
        const chartStyle = {
            height:118,
            width:180
        };
        const noDataStyle = {
            height:118,
            width:180,
            textAlign: 'center',
            paddingTop: '45px'
        };
        return <div style={style}>
            {topHtml}
            <div ref="container" style={chartStyle}><div style={noDataStyle}>{lang.noData}</div></div>
            <div className='v-pointchart-middle-div'>
                <Dropdown overlay={menu} trigger={['click']}><a>{pointName}</a></Dropdown>
            </div>
            <div className='v-pointchart-bottom-ul'>
                <ul>
                    {ulChildren}
                </ul>
                <ul>
                    {ulChildrenValue}
                </ul>
            </div>
        </div>
    }

    componentDidMount() {
        this.setChart();
    }

    componentDidUpdate(nextProps,nextState) {
        const {data,chartType,isShowNullValue,settings} = this.props;
        const isUpdateChart = data != nextProps.data ||
            isShowNullValue != nextProps.isShowNullValue ||
            settings != nextProps.settings ||
            chartType != nextProps.chartType;
        if(isUpdateChart){
            this.setChart();
        }
    }

    setChart(){
        const {data,chartType,animation,pointId,isShowNullValue,settings,position} = this.props;
        let series = [],xAxis = [],isShowChart = false,dimensionName = '';
        if(data){
            const {dimensions,cycles,metrics} = data;
            if(!cycles.length || !metrics.length){
                return;
            }
            const cycleObj = this.getCycleData(cycles);
            const dimensionObj = this.getDimensionData(dimensions);
            let yAxis = [],utAxis = [],ltAxis = [],usAxis = [],lsAxis =[],urAxis = [],lrAxis = [];
            metrics.forEach(metric => {
                let limitStyle = {
                    normal: {
                        color: webtop.getGreenColor()
                    }
                };
                const cCycle = cycleObj['cycle_'+metric.cycleId];
                const currentDimension = dimensionObj['dimension_'+metric.dimensionId];
                if (cCycle) {
                    if(metric.flag == 0 || metric.flag == 2){
                        if(isShowNullValue && currentDimension){
                            limitStyle.normal.color =  webtop.getGreenColor();
                            yAxis.push({value:'',itemStyle: limitStyle});
                            utAxis.push(currentDimension.ut);
                            ltAxis.push(currentDimension.lt);
                            usAxis.push(currentDimension.us);
                            lsAxis.push(currentDimension.ls);
                            urAxis.push(currentDimension.ur);
                            lrAxis.push(currentDimension.lr);
                            xAxis.push(cCycle.code + ' / ' + cCycle.startedAt);
                        }
                        return;
                    }
                    if (currentDimension) {
                        let deviation = parseFloat(metric.deviation);
                        if(deviation > currentDimension.ut && currentDimension.us >= deviation){
                            limitStyle.normal.color =  webtop.getYellowColor();
                        }else if(deviation > currentDimension.us){
                            limitStyle.normal.color =  webtop.getRedColor();
                        }else if(deviation >= currentDimension.ls && currentDimension.lt > deviation){
                            limitStyle.normal.color =  webtop.getYellowColor();
                        }else if(deviation < currentDimension.ls){
                            limitStyle.normal.color =  webtop.getRedColor();
                        }else if(deviation <= currentDimension.ut){
                            limitStyle.normal.color =  webtop.getGreenColor();
                        }else if(deviation >= currentDimension.lt){
                            limitStyle.normal.color =  webtop.getGreenColor();
                        }
                        if(metric.flag == 4 || metric.flag == 8){
                            limitStyle.normal.color =  webtop.getGrayColor();
                        }
                        isShowChart = true;
                        yAxis.push({value:metric.deviation,itemStyle: limitStyle});
                        utAxis.push(currentDimension.ut);
                        ltAxis.push(currentDimension.lt);
                        usAxis.push(currentDimension.us);
                        lsAxis.push(currentDimension.ls);
                        urAxis.push(currentDimension.ur);
                        lrAxis.push(currentDimension.lr);
                        xAxis.push(cCycle.code + ' / ' + cCycle.startedAt);
                        dimensionName = currentDimension.dimensionName;
                    }
                }
            });
            let obj = {
                name: dimensionName,
                type: 'bar',
                data: yAxis
            };
            if(chartType == 'line'){
                obj.type = 'line';
                obj.symbol = 'circle';
                obj.symbolSize = 2;
                obj.lineStyle ={normal: {color: webtop.getGrayColor(), width: 1}};
                obj.showAllSymbol = true;
            }
            series.push(obj);
            series.push({
                name: 'ut',
                symbol: 'none',
                type: 'line',
                data: utAxis,
                itemStyle: {normal: {color: webtop.getGreenColor(),lineStyle:{width:1}}}
            });
            series.push({
                name: 'lt',
                symbol: 'none',
                type: 'line',
                data: ltAxis,
                itemStyle: {normal: {color: webtop.getGreenColor(),lineStyle:{width:1}}}
            });
            series.push({
                name: 'us',
                symbol: 'none',
                type: 'line',
                data: usAxis,
                itemStyle: {normal: {color: webtop.getYellowColor(),lineStyle:{width:1}}}
            });
            series.push({
                name: 'ls',
                symbol: 'none',
                type: 'line',
                data: lsAxis,
                itemStyle: {normal: {color: webtop.getYellowColor(),lineStyle:{width:1}}}
            });
            series.push({
                name: 'ur',
                symbol: 'none',
                type: 'line',
                data: urAxis,
                itemStyle: {normal: {color: webtop.getRedColor(),lineStyle:{width:1}}}
            });
            series.push({
                name: 'lr',
                symbol: 'none',
                type: 'line',
                data: lrAxis,
                itemStyle: {normal: {color: webtop.getRedColor(),lineStyle:{width:1}}}
            });
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                position: position
            },
            grid: {
                top: '10%',
                left: '0',
                right: '8%',
                bottom: '0',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                show:false,
                axisLabel: {
                    margin:0
                },
                data:xAxis
            },
            yAxis: {
                type: 'value',
            },
            series: series
        };
        if(isShowChart){
            const myChart = echarts.init(this.refs.container);
            myChart.setOption(option);
            window.dataLoadOverFlag = true;
        }
    }

    getLastBuild(){
        let dimensionObj = null;
        const {data} = this.props;
        if(data){
            const {dimensions,cycles,metrics} = data;
            if(!cycles.length || !metrics.length){
                return null;
            }
            const cycleObj = this.getCycleData(cycles);
            const dimensionData = this.getDimensionData(dimensions);
            metrics.forEach(metric => {
                let colorStyle = webtop.getGreenColor();
                const currentCycle = cycleObj['cycle_'+metric.cycleId];
                if (currentCycle) {
                    if(metric.flag == 0 || metric.flag == 2){
                        return;
                    }
                    if (dimensionData['dimension_'+metric.dimensionId]) {
                        let deviation = parseFloat(metric.deviation);
                        if(deviation > currentCycle.ut && currentCycle.us >= deviation){
                            colorStyle =  webtop.getYellowColor();
                        }else if(deviation > currentCycle.us){
                            colorStyle =  webtop.getRedColor();
                        }else if(deviation >= currentCycle.ls && currentCycle.lt > deviation){
                            colorStyle =  webtop.getYellowColor();
                        }else if(deviation < currentCycle.ls){
                            colorStyle =  webtop.getRedColor();
                        }else if(deviation <= currentCycle.ut){
                            colorStyle =  webtop.getGreenColor();
                        }else if(deviation >= currentCycle.lt){
                            colorStyle =  webtop.getGreenColor();
                        }
                        if(metric.flag == 4 || metric.flag == 8){
                            colorStyle = webtop.getGrayColor();
                        }
                        dimensionObj = {value:metric.deviation,itemStyle: {normal: {color: colorStyle}}};
                    }
                }
            });

        }
        return dimensionObj;
    }

    getBackgroundColor(value,lower,upper,tendency){
        let backgroundColor = '';
        if(!lower || !upper){
            return backgroundColor;
        }
        if(value <= lower){
            if(tendency == 'bigger'){
                backgroundColor = webtop.getRedColor();
            }else{
                backgroundColor = webtop.getGreenColor();
            }
        }else if(value > lower && value < upper){
            backgroundColor = webtop.getYellowColor();
        }else if(value >= upper){
            if(tendency == 'bigger'){
                backgroundColor = webtop.getGreenColor();
            }else{
                backgroundColor = webtop.getRedColor();
            }
        }
        return backgroundColor;
    }

    getCycleData(cycles){
        const cycleObj = {};
        cycles && cycles.forEach(item => {
            let date = item.startedAt ? DateTime.parse(item.startedAt).toString() : '';
            cycleObj['cycle_'+item.id] = {
                startedAt: date,
                code: item.code
            }
        });
        return cycleObj;
    }

    getDimensionData(dimensions){
        const {pointId} = this.props;
        const dimensionObj = {};
        dimensions && dimensions.forEach(dimension => {
            if (dimension.id == pointId) {
                const {tolerances} = dimension;
                let ur = '', lr = '', ut = '', lt = '', us = '', ls = '';
                tolerances.forEach(tolerance => {
                    if (tolerance.code == 'Nominal') {
                        return null;
                    }
                    if (tolerance.code == 'TrendUpper') {
                        ut = parseFloat(tolerance.value);
                    } else if (tolerance.code == 'TrendLower') {
                        lt = parseFloat(tolerance.value);
                    } else if (tolerance.code == 'SpecUpper') {
                        us = parseFloat(tolerance.value);
                    } else if (tolerance.code == 'SpecLower') {
                        ls = parseFloat(tolerance.value);
                    } else if (tolerance.code == 'RejectUpper') {
                        ur = parseFloat(tolerance.value);
                    } else if (tolerance.code == 'RejectLower') {
                        lr = parseFloat(tolerance.value);
                    }
                });
                dimensionObj['dimension_'+dimension.id] = {
                    dimensionName: dimension.code,
                    ut,
                    lt,
                    us,
                    ls,
                    ur,
                    lr
                }
            }
        });
        return dimensionObj;
    }
}

export default reduxUtility.connectComponent({
    component: PointDetailsChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});