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
            const {dimensions} = data;
            dimensions.forEach(dimension => {
                if(dimension.id == pointId){
                    pointName = dimension.name;
                    const {tolerances,statistic} = dimension;
                    average = (statistic.average || statistic.average === 0) ? parseFloat(statistic.average).toFixed(2) : '-';
                    cp = (statistic.cp || statistic.cp === 0) ? parseFloat(statistic.cp).toFixed(2) : '-';
                    cpk = (statistic.cpk || statistic.cpk === 0) ? parseFloat(statistic.cpk).toFixed(2) : '-';
                    pp = (statistic.pp || statistic.pp === 0) ? parseFloat(statistic.pp).toFixed(2) : '-';
                    ppk = (statistic.ppk || statistic.ppk === 0) ? parseFloat(statistic.ppk).toFixed(2) : '-';
                    sixSigma = (statistic.sixSigma || statistic.sixSigma == 0) ? parseFloat(statistic.sixSigma).toFixed(2) : '-';
                    range = (statistic.range || statistic.range === 0) ? parseFloat(statistic.range).toFixed(2) : '-';
                    percentageInSpec = (statistic.percentageInSpec || statistic.percentageInSpec == 0) ? parseFloat(statistic.percentageInSpec).toFixed(2) : '-';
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
                                name = '6δ';
                                let sixSigmaValue = parseFloat(statistic.sixSigma);
                                itemBackgroundColor = this.getBackgroundColor(sixSigmaValue,sixSigmaLower,sixSigmaUpper);
                                itemValue = sixSigma;
                            }else if(param == 'RNG'){
                                itemValue = range;
                            }else if(param == 'LST'){
                                let lastBuildData = this.getLastBuild();
                                if(lastBuildData){
                                    itemBackgroundColor = lastBuildData.itemStyle;
                                    itemValue = lastBuildData.value ? lastBuildData.value : '-';
                                }else{
                                    itemValue = '-';
                                }
                            }else if(param == 'ACC'){
                                itemValue = percentageInSpec;
                            }
                            let liItem = <li key={param} style={{backgroundColor: itemBackgroundColor}}>{name}</li>;
                            let liItemValue = <li key={index}>{itemValue}</li>;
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
            height:117,
            width:180
        };
        const noDataStyle = {
            height:117,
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
        if(data){
            let series = [],xAxis = [],pointName = '',isShowChart = false;
            const {dimensions,cycles,metrics} = data;
            if(!cycles.length || !metrics.length){
                return;
            }
            dimensions.forEach(dimension => {
                if(dimension.id == pointId){
                    pointName = dimension.name;
                    let lines = [];
                    const {tolerances,statistic} = dimension;
                    let ur = '',lr = '',ut = '',lt = '',us = '',ls = '';
                    tolerances.forEach(tolerance => {
                        if(tolerance.code == 'Nominal'){
                            return;
                        }
                        let lineObj = {
                            symbol: 'none',
                            type: 'line',
                            data: [],
                            itemStyle: {normal: {color: webtop.getGreenColor(),lineStyle:{width:1}}}
                        };
                        if(tolerance.code == 'TrendUpper'){
                            lineObj.name = 'ut';
                            ut = parseFloat(tolerance.value);
                            lines.push(lineObj);
                        }else if(tolerance.code == 'TrendLower'){
                            lineObj.name = 'lt';
                            lt = parseFloat(tolerance.value);
                            lines.push(lineObj);
                        }else if(tolerance.code == 'SpecUpper'){
                            lineObj.name = 'us';
                            lineObj.itemStyle.normal.color = webtop.getYellowColor();
                            us = parseFloat(tolerance.value);
                            lines.push(lineObj);
                        }else if(tolerance.code == 'SpecLower'){
                            lineObj.name = 'ls';
                            lineObj.itemStyle.normal.color = webtop.getYellowColor();
                            ls = parseFloat(tolerance.value);
                            lines.push(lineObj);
                        }else if(tolerance.code == 'RejectUpper'){
                            lineObj.name = 'ur';
                            lineObj.itemStyle.normal.color = webtop.getRedColor();
                            ur = parseFloat(tolerance.value);
                            lines.push(lineObj);
                        }else if(tolerance.code == 'RejectLower'){
                            lineObj.name = 'lr';
                            lineObj.itemStyle.normal.color = webtop.getRedColor();
                            lr = parseFloat(tolerance.value);
                            lines.push(lineObj);
                        }
                    });

                    let yAxis = [];
                    cycles.forEach(cycle => {
                        let date = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
                        xAxis.push(cycle.code + ' / ' + date);
                        metrics.forEach(metric => {
                            let addDeviationFlag = true;
                            let limitStyle = {
                                normal: {
                                    color: webtop.getGreenColor()
                                }
                            };
                            if (metric.cycleId == cycle.id) {
                                if(metric.flag == 0 || metric.flag == 2){
                                    addDeviationFlag = false;
                                }
                                if (dimension.id == metric.dimensionId) {
                                    if(addDeviationFlag){
                                        let deviation = parseFloat(metric.deviation);
                                        if(deviation > ut && us > deviation){
                                            limitStyle.normal.color =  webtop.getYellowColor();
                                        }else if(deviation > us){
                                            limitStyle.normal.color =  webtop.getRedColor();
                                        }else if(deviation > ls && lt > deviation){
                                            limitStyle.normal.color =  webtop.getYellowColor();
                                        }else if(deviation < ls){
                                            limitStyle.normal.color =  webtop.getRedColor();
                                        }else if(deviation < ut){
                                            limitStyle.normal.color =  webtop.getGreenColor();
                                        }else if(deviation > lt){
                                            limitStyle.normal.color =  webtop.getGreenColor();
                                        }
                                        if(metric.flag == 4 || metric.flag == 8){
                                            limitStyle.normal.color =  webtop.getGrayColor();
                                        }
                                        isShowChart = true;
                                        yAxis.push({value:metric.deviation,itemStyle: limitStyle});
                                    }else{
                                        if(isShowNullValue){
                                            limitStyle.normal.color =  webtop.getGreenColor();
                                            yAxis.push({value:'',itemStyle: limitStyle});
                                        }
                                    }
                                }
                            }
                        });
                    });
                    let obj = {
                        name: pointName,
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
                    let yAxisLength = yAxis.length;
                    lines.forEach(line => {
                        for(let i=0;i < yAxisLength;i++){
                            if(line.name == 'ut'){
                                line.data.push(ut);
                            }else if(line.name == 'lt'){
                                line.data.push(lt);
                            }else if(line.name == 'us'){
                                line.data.push(us);
                            }else if(line.name == 'ls'){
                                line.data.push(ls);
                            }else if(line.name == 'ur'){
                                line.data.push(ur);
                            }else if(line.name == 'lr'){
                                line.data.push(lr);
                            }
                        }
                        series.push(line);
                    });
                }
            });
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
                    show: false,
                    axisLabel: {
                        margin:0
                    }
                },
                series: series
            };
            if(isShowChart){
                const myChart = echarts.init(this.refs.container);
                myChart.setOption(option);
                window.dataLoadOverFlag = true;
            }
        }
    }

    getLastBuild(){
        let dimensionObj = null;
        const {data,pointId} = this.props;
        if(data){
            const {dimensions,cycles,metrics} = data;
            if(!cycles.length || !metrics.length){
                return null;
            }
            dimensions.forEach(dimension => {
                if(dimension.id == pointId){
                    const {tolerances} = dimension;
                    let ur = '',lr = '',ut = '',lt = '',us = '',ls = '';
                    tolerances.forEach(tolerance => {
                        if(tolerance.code == 'Nominal'){
                            return null;
                        }
                        if(tolerance.code == 'TrendUpper'){
                            ut = parseFloat(tolerance.value);
                        }else if(tolerance.code == 'TrendLower'){
                            lt = parseFloat(tolerance.value);
                        }else if(tolerance.code == 'SpecUpper'){
                            us = parseFloat(tolerance.value);
                        }else if(tolerance.code == 'SpecLower'){
                            ls = parseFloat(tolerance.value);
                        }else if(tolerance.code == 'RejectUpper'){
                            ur = parseFloat(tolerance.value);
                        }else if(tolerance.code == 'RejectLower'){
                            lr = parseFloat(tolerance.value);
                        }
                    });
                    cycles.forEach(cycle => {
                        metrics.forEach(metric => {
                            let addDeviationFlag = true;
                            let colorStyle = webtop.getGreenColor();
                            if (metric.cycleId == cycle.id) {
                                if(metric.flag == 0 || metric.flag == 2){
                                    addDeviationFlag = false;
                                }
                                if (dimension.id == metric.dimensionId) {
                                    if(addDeviationFlag){
                                        let deviation = parseFloat(metric.deviation);
                                        if(deviation > ut && us > deviation){
                                            colorStyle =  webtop.getYellowColor();
                                        }else if(deviation > us){
                                            colorStyle =  webtop.getRedColor();
                                        }else if(deviation > ls && lt > deviation){
                                            colorStyle =  webtop.getYellowColor();
                                        }else if(deviation < ls){
                                            colorStyle =  webtop.getRedColor();
                                        }else if(deviation < ut){
                                            colorStyle =  webtop.getGreenColor();
                                        }else if(deviation > lt){
                                            colorStyle =  webtop.getGreenColor();
                                        }
                                        if(metric.flag == 4 || metric.flag == 8){
                                            colorStyle.normal.color =  webtop.getGrayColor();
                                        }
                                        dimensionObj = {value:metric.deviation,itemStyle: colorStyle};
                                    }
                                }
                            }
                        });
                    });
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