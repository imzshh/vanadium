/**
 * Created by Administrator on 2016-7-19.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import {Table} from 'antd';

class ProductQualityTable extends Component {

    render(){
        const {style} = this.props;
        let tableData = this.getDimensionData();
        let columns = [],dataSource = [];
        if(tableData){
            columns = tableData.columns;
            dataSource = tableData.dataSource;
        }
        const xValue = columns.length > 14 ? 1300 + 140*(columns.length - 14) : 1300,yValue = style && style.height ? style.height : 300;
        let tableParams = {
            columns: columns,
            dataSource: dataSource,
            scroll: {x:xValue}
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: {x:xValue,y:yValue},
                bodyStyle: {height: yValue}
            };
        }
        return (
            <Table {...tableParams} size='middle' pagination={false}/>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        return this.props.data != nextProps.data;
    }

    getDimensionData() {
        const {data} = this.props;
        if(!data){
            return null;
        }
        const {dimensions,cycles,metrics} = data;
        const dataSource = [];
        const {columns,cycleObj} = this.getCycleData(cycles);
        const metricObj = this.getMetricData(metrics,cycleObj);
        dimensions && dimensions.forEach(dimension => {
            let reject = 0,spec = 0;
            let {tolerances,statistic} = dimension;
            let dataSourceItem = {
                key: dimension.id,
                name: dimension.name,
                description: dimension.description,
                reject: statistic.amoutOutOfReject,
                spec: statistic.amoutOutOfSpec,
                maximal: statistic.maximal ? parseFloat(statistic.maximal).toFixed(2) : statistic.maximal,
                minimal: statistic.minimal ? parseFloat(statistic.minimal).toFixed(2) : statistic.minimal,
                range: statistic.range ? parseFloat(statistic.range).toFixed(2) : statistic.range,
                average: statistic.average ? parseFloat(statistic.average).toFixed(2) : statistic.average,
                sixSigma: statistic.sixSigma ? parseFloat(statistic.sixSigma).toFixed(2) : statistic.sixSigma,
                cp: statistic.cp ? parseFloat(statistic.cp).toFixed(2) : statistic.cp,
                cpk: statistic.cpk ? parseFloat(statistic.cpk).toFixed(2) : statistic.cpk,
                pp: statistic.pp ? parseFloat(statistic.pp).toFixed(2) : statistic.pp,
                ppk: statistic.ppk ? parseFloat(statistic.ppk).toFixed(2) : statistic.ppk
            };
            let usValue = null,lsValue = null,urValue = null,lrValue = null,utValue = null,ltValue = null;
            tolerances.forEach(tolerance => {
                const value = tolerance.value ? tolerance.value : '';
                if(tolerance.code == 'SpecUpper'){
                    usValue = value;
                    dataSourceItem.us = value;
                }else if(tolerance.code == 'SpecLower'){
                    lsValue = value;
                    dataSourceItem.ls = value;
                }else if(tolerance.code == 'RejectUpper'){
                    urValue = value;
                    dataSourceItem.ur = value;
                }else if(tolerance.code == 'RejectLower'){
                    lrValue = value;
                    dataSourceItem.lr = value;
                }else if(tolerance.code == 'TrendUpper'){
                    utValue = value;
                    dataSourceItem.ut = value;
                }else if(tolerance.code == 'TrendLower'){
                    ltValue = value;
                    dataSourceItem.lt = value;
                }
            });
            lsValue = lsValue || lsValue === 0 ? lsValue : '--';
            usValue = usValue || usValue === 0 ? usValue : '--';
            dataSourceItem.specValue = lsValue + '/' + usValue;
            if(metricObj['dimension_'+ dimension.id]){
                dataSourceItem = Object.assign({},dataSourceItem,metricObj['dimension_'+ dimension.id]);
            }
            dataSource.push(dataSourceItem);
        });
        return {dataSource,columns};
    }

    getCycleData(cycles){
        const {lang} = this.props;
        const cycleObj = {};
        let spanOneStyle = {
            display: 'block',
            height: '35px',
            lineHeight: '35px',
            paddingLeft: '5px',
            width: 80,
            margin: 0,
            wordBreak: 'break-all'
        };
        let columns = [{
            title: 'reject',
            dataIndex: 'reject',
            sorter: (a, b) => a.reject - b.reject,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.reject}</span>;
            },
            width: 80
        },{
            title: 'spec',
            dataIndex: 'spec',
            sorter: (a, b) => a.spec - b.spec,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.spec}</span>;
            },
            width: 80
        },{
            title: lang.monitoringName,
            dataIndex: 'name',
            render: (item,data,index) => {
                const newStyle = Object.assign({},spanOneStyle,{width: 130});
                return <span style={newStyle}>{data.name}</span>;
            },
            width: 130
        },{
            title: lang.spec,
            dataIndex: 'specValue',
            render: (item,data,index) => {
                return <span style={Object.assign({},spanOneStyle,{width:90})}>{data.specValue}</span>;
            },
            width: 90
        },{
            title: lang.monitoringDescription,
            dataIndex: 'description',
            render: (item,data,index) => {
                return <span style={Object.assign({},spanOneStyle,{width:200})}>{data.description}</span>;
            },
            width: 200
        },{
            title: lang.maximal,
            dataIndex: 'maximal',
            sorter: (a, b) => a.maximal - b.maximal,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.maximal}</span>;
            },
            width: 80
        },{
            title: lang.minimal,
            dataIndex: 'minimal',
            sorter: (a, b) => a.minimal - b.minimal,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.minimal}</span>;
            },
            width: 80
        },{
            title: lang.range,
            dataIndex: 'range',
            sorter: (a, b) => a.range - b.range,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.range}</span>;
            },
            width: 80
        },{
            title: lang.average,
            dataIndex: 'average',
            sorter: (a, b) => a.average - b.average,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.average}</span>;
            },
            width: 80
        },{
            title: '6Sigma',
            dataIndex: 'sixSigma',
            sorter: (a, b) => a.sixSigma - b.sixSigma,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.sixSigma}</span>;
            },
            width: 80
        },{
            title: lang.cpValue,
            dataIndex: 'cp',
            sorter: (a, b) => a.cp - b.cp,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.cp}</span>;
            },
            width: 80
        },{
            title: lang.cpkValue,
            dataIndex: 'cpk',
            sorter: (a, b) => a.cpk - b.cpk,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.cpk}</span>;
            },
            width: 80
        },{
            title: lang.ppValue,
            dataIndex: 'pp',
            sorter: (a, b) => a.pp - b.pp,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.pp}</span>;
            },
            width: 80
        },{
            title: lang.ppkValue,
            dataIndex: 'ppk',
            sorter: (a, b) => a.ppk - b.ppk,
            render: (item,data,index) => {
                return <span style={spanOneStyle}>{data.ppk}</span>;
            },
            width: 80
        }];
        cycles && cycles.forEach(cycle => {
            const divStyle = {
                textAlign: 'center',
                height:'35px',
                width: '100%'
            };
            const spanStyle = {
                display: 'block',
                height: '35px',
                lineHeight: '35px',
                width: 140,
                textAlign: 'center',
                margin: 0,
                wordBreak: 'break-all'
            };
            let date = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
            const titleHtml = <div style={divStyle}>
                <span>{cycle.code}</span><br/>
                <span>{date}</span>
            </div>;
            let columnsItem = {
                title:  titleHtml,
                dataIndex: `deviation_${cycle.id}`,
                render: (text,record,index) => {
                    const {ut,lt,us,ls,ur,lr} = record || {};
                    const currentText = Math.abs(parseFloat(text));
                    let currentBG;

                    if(text == undefined || text == 'undefined'){
                        text = "　";
                    }else if((ut || ut === 0) && (lt || lt === 0) && currentText <= ut && currentText >= lt){
                        currentBG = webtop.getGreenColor();
                    }else if(((ut || ut === 0) && (us || us === 0) && currentText > ut && currentText <= us) ||
                        ((lt || lt === 0) && (ls || ls === 0) && currentText < lt && currentText >= ls)){
                        currentBG = webtop.getYellowColor();
                    }else if((((us || us === 0) && (ur || ur === 0) && currentText > us && currentText <= ur) ||
                        ((ls || ls === 0) && (lr || lr === 0) && currentText < ls && currentText >= lr))){
                        currentBG = webtop.getRedColor();
                    }else if((((ur || ur === 0) && currentText > ur) || ((lr || lr === 0) && currentText < lr))){
                        currentBG = webtop.getPurpleColor();
                    }
                    return <span style={Object.assign({},spanStyle,{backgroundColor: currentBG})}>{text}</span>;
                },
                width: 140
            };
            columns.push(columnsItem);
            cycleObj['cycle_'+cycle.id] = true;
        });
        return {columns,cycleObj};
    }

    getMetricData(metrics,cycleObj){
        const metricObj = {};
        metrics && metrics.forEach(metric => {
            let currentDimension = metricObj['dimension_'+metric.dimensionId];
            if(!currentDimension){
                currentDimension = {};
            }
            if(cycleObj['cycle_'+metric.cycleId] && currentDimension){
                currentDimension[`deviation_${metric.cycleId}`] = metric.deviation;
            }
            metricObj['dimension_'+metric.dimensionId] = currentDimension;
        });
        return metricObj;
    }
}

export default reduxUtility.connectComponent({
    component: ProductQualityTable,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});