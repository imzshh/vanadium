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
        const {height} = this.props;
        let tableHeight = '300px';
        if(height){
            tableHeight = height + 'px';
        }
        let tableData = this.trimProductQuality();
        let columns = [],dataSource = [];
        if(tableData){
            columns = tableData.columns;
            dataSource = tableData.dataSource;
        }
        return (
            <Table columns={columns} ref='myTable' bodyStyle={{height:tableHeight}} useFixedHeader={true} dataSource={dataSource} scroll={{x:200,y:200}} pagination={false}></Table>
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
            width: 120
        },{
            title: 'spec',
            dataIndex: 'spec',
            sorter: (a, b) => a.spec - b.spec,
            width: 120
        },{
            title: lang.monitoringName,
            dataIndex: 'fullName',
            sorter: (a, b) => a.fullName - b.fullName,
            width: 120
        },{
            title: lang.spec,
            dataIndex: 'specValue',
            sorter: (a, b) => a.trend - b.trend,
            width: 120
        },{
            title: lang.monitoringDescription,
            dataIndex: 'description',
            sorter: (a, b) => a.description - b.description,
            width: 200
        },{
            title: lang.maximal,
            dataIndex: 'maximal',
            sorter: (a, b) => a.maximal - b.maximal,
            width: 120
        },{
            title: lang.minimal,
            dataIndex: 'minimal',
            sorter: (a, b) => a.minimal - b.minimal,
            width: 120
        },{
            title: lang.range,
            dataIndex: 'range',
            sorter: (a, b) => a.range - b.range,
            width: 120
        },{
            title: lang.average,
            dataIndex: 'average',
            sorter: (a, b) => a.average - b.average,
            width: 120
        },{
            title: '6Sigma',
            dataIndex: 'sixSigma',
            sorter: (a, b) => a.sixSigma - b.sixSigma,
            width: 120
        },{
            title: lang.cpValue,
            dataIndex: 'cp',
            sorter: (a, b) => a.cp - b.cp,
            width: 120
        },{
            title: lang.cpkValue,
            dataIndex: 'cpk',
            sorter: (a, b) => a.cpk - b.cpk,
            width: 120
        },{
            title: lang.ppValue,
            dataIndex: 'pp',
            sorter: (a, b) => a.pp - b.pp,
            width: 120
        },{
            title: lang.ppkValue,
            dataIndex: 'ppk',
            sorter: (a, b) => a.ppk - b.ppk,
            width: 120
        }];
        dimensions.forEach((dimension,index) => {
            let reject = 0,spec = 0;
            let {tolerances,statistic} = dimension;
            let dataSourceItem = {
                key: dimension.id,
                fullName: dimension.fullName,
                description: '',
                maximal: parseFloat(statistic.maximal).toFixed(2),
                minimal: parseFloat(statistic.minimal).toFixed(2),
                range: parseFloat(statistic.range).toFixed(2),
                average: parseFloat(statistic.average).toFixed(2),
                sixSigma: parseFloat(statistic.sixSigma).toFixed(2),
                cp: parseFloat(statistic.cp).toFixed(2),
                cpk: parseFloat(statistic.cpk).toFixed(2),
                pp: parseFloat(statistic.pp).toFixed(2),
                ppk: parseFloat(statistic.ppk).toFixed(2)
            };
            let us = null,ls = null,ur = null,lr = null;
            tolerances.forEach(tolerance => {
                if(tolerance.code == 'SpecUpper'){
                    us = tolerance.value;
                }else if(tolerance.code == 'SpecLower'){
                    ls = tolerance.value;
                }else if(tolerance.code == 'RejectUpper'){
                    ur = tolerance.value;
                }else if(tolerance.code == 'RejectLower'){
                    lr = tolerance.value;
                }
            });
            dataSourceItem.specValue = ls + '/' + us;
            cycles.forEach(cycle => {
                if(index == 0){
                    let date = cycle.startedAt.substring(0,10) + ' ' + cycle.startedAt.substring(11,19);
                    let columnsItem = {
                        title: cycle.code + ' / ' + date,
                        dataIndex: 'deviation_' + cycle.code,
                        render: (text,record,index) => {
                            let spanStyle = {
                                display: 'inline-block',
                                height: '51px',
                                lineHeight: '51px',
                                width: '220px',
                                textAlign: 'center',
                                margin: '0 0',
                                wordBreak: 'break-all',
                                backgroundColor: webtop.getGrayColor()
                            };
                            if(text == undefined || text == 'undefined'){
                                spanStyle.backgroundColor = webtop.getGrayColor();
                                spanStyle.margin = '0 0 -6px';
                            }else if(Math.abs(parseFloat(text)) < us){
                                spanStyle.backgroundColor = webtop.getGreenColor();
                            }else if(Math.abs(parseFloat(text)) > us && Math.abs(parseFloat(text)) < ur){
                                spanStyle.backgroundColor = webtop.getYellowColor();
                            }else if(Math.abs(parseFloat(text)) > ur){
                                spanStyle.backgroundColor = webtop.getRedColor();
                            }
                            return <span style={spanStyle}>{text}</span>;
                        },
                        width: 220
                    };
                    columns.push(columnsItem);
                }
                metrics.forEach(metric => {
                    if(cycle.id == metric.cycleId && metric.dimensionId == dimension.id){
                        dataSourceItem['deviation_' + cycle.code] = metric.deviation;
                        if(metric.deviation){
                            let deviationValue = Math.abs(parseFloat(metric.deviation));
                            if(deviationValue > us){
                                spec++;
                            }
                            if(deviationValue > ur){
                                reject++;
                            }
                        }
                    }
                });
            });
            dataSourceItem.reject = reject;
            dataSourceItem.spec = spec;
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