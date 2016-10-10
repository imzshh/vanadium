/**
 * Created by Administrator on 2016-7-19.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Table} from 'antd';

class ProductQualityTable extends Component {

    render(){
        const {style} = this.props;
        let tableData = this.trimProductQuality();
        let columns = [],dataSource = [];
        if(tableData){
            columns = tableData.columns;
            dataSource = tableData.dataSource;
        }
        return (
            <Table columns={columns} size='middle' bodyStyle={style} useFixedHeader={true} dataSource={dataSource} scroll={{x:200,y:200}} pagination={false}></Table>
        )
    }

    trimProductQuality(){
        const {data,lang} = this.props;
        if(!data){
            return null;
        }
        const {dimensions,cycles,metrics} = data;
        let dataSource = [];
        let columns = [{
            title: 'reject',
            dataIndex: 'reject',
            sorter: (a, b) => a.reject - b.reject,
            width: 80
        },{
            title: 'spec',
            dataIndex: 'spec',
            sorter: (a, b) => a.spec - b.spec,
            width: 80
        },{
            title: lang.monitoringName,
            dataIndex: 'name',
            sorter: (a, b) => a.name - b.name,
            width: 80
        },{
            title: lang.spec,
            dataIndex: 'specValue',
            sorter: (a, b) => a.trend - b.trend,
            width: 90
        },{
            title: lang.monitoringDescription,
            dataIndex: 'description',
            sorter: (a, b) => a.description - b.description,
            width: 200
        },{
            title: lang.maximal,
            dataIndex: 'maximal',
            sorter: (a, b) => a.maximal - b.maximal,
            width: 80
        },{
            title: lang.minimal,
            dataIndex: 'minimal',
            sorter: (a, b) => a.minimal - b.minimal,
            width: 80
        },{
            title: lang.range,
            dataIndex: 'range',
            sorter: (a, b) => a.range - b.range,
            width: 80
        },{
            title: lang.average,
            dataIndex: 'average',
            sorter: (a, b) => a.average - b.average,
            width: 80
        },{
            title: '6Sigma',
            dataIndex: 'sixSigma',
            sorter: (a, b) => a.sixSigma - b.sixSigma,
            width: 80
        },{
            title: lang.cpValue,
            dataIndex: 'cp',
            sorter: (a, b) => a.cp - b.cp,
            width: 80
        },{
            title: lang.cpkValue,
            dataIndex: 'cpk',
            sorter: (a, b) => a.cpk - b.cpk,
            width: 80
        },{
            title: lang.ppValue,
            dataIndex: 'pp',
            sorter: (a, b) => a.pp - b.pp,
            width: 80
        },{
            title: lang.ppkValue,
            dataIndex: 'ppk',
            sorter: (a, b) => a.ppk - b.ppk,
            width: 80
        }];
        dimensions.forEach((dimension,index) => {
            let reject = 0,spec = 0;
            let {tolerances,statistic} = dimension;
            let dataSourceItem = {
                key: dimension.id + '_' + index,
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
            let us = null,ls = null,ur = null,lr = null,ut = null,lt = null;
            tolerances.forEach(tolerance => {
                const value = tolerance.value ? tolerance.value : '';
                if(tolerance.code == 'SpecUpper'){
                    us = value;
                }else if(tolerance.code == 'SpecLower'){
                    ls = value;
                }else if(tolerance.code == 'RejectUpper'){
                    ur = value;
                }else if(tolerance.code == 'RejectLower'){
                    lr = value;
                }else if(tolerance.code == 'TrendUpper'){
                    ut = value;
                }else if(tolerance.code == 'TrendLower'){
                    lt = value;
                }
            });
            dataSourceItem.specValue = ls + '/' + us;
            cycles.forEach(cycle => {
                if(index == 0){
                    const divStyle = {
                        textAlign: 'center',
                        height:'31px',
                        width: '100%'
                    };
                    let date = cycle.startedAt.substring(0,10) + ' ' + cycle.startedAt.substring(11,19);
                    const titleHtml = <div style={divStyle}>
                        <span>{cycle.code}</span><br/>
                        <span>{date}</span>
                    </div>;
                    let columnsItem = {
                        title:  titleHtml,
                        dataIndex: `deviation_${cycle.id}`,
                        render: (text,record,index) => {
                            let spanStyle = {
                                display: 'inline-block',
                                height: '31px',
                                color: '#333333',
                                lineHeight: '31px',
                                width: '140px',
                                textAlign: 'center',
                                margin: '0 0',
                                wordBreak: 'break-all'
                            };
                            if(text == undefined || text == 'undefined'){
                                spanStyle.margin = '0 0 -6px';
                            }else if(Math.abs(parseFloat(text)) < ut){
                                spanStyle.backgroundColor = webtop.getGreenColor();
                            }else if(Math.abs(parseFloat(text)) > ut && Math.abs(parseFloat(text)) < us){
                                spanStyle.backgroundColor = webtop.getYellowColor();
                            }else if(Math.abs(parseFloat(text)) > us && Math.abs(parseFloat(text)) < ur){
                                spanStyle.backgroundColor = webtop.getRedColor();
                            }else if(Math.abs(parseFloat(text)) > ur){
                                spanStyle.backgroundColor = webtop.getPurpleColor();
                            }
                            return <span style={spanStyle}>{text}</span>;
                        },
                        width: 140
                    };
                    columns.push(columnsItem);
                }
                metrics.forEach(metric => {
                    if(cycle.id == metric.cycleId && metric.dimensionId == dimension.id){
                        dataSourceItem[`deviation_${cycle.id}`] = metric.deviation;
                    }
                });
            });
            dataSource.push(dataSourceItem);
        });
        return {columns:columns,dataSource:dataSource};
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