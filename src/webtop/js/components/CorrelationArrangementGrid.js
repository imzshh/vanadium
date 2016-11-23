/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import {Table} from 'antd';
import * as webtop from '../utilities/webtopUtility';
import * as reduxUtility from '../utilities/reduxUtility';

class CorrelationArrangementGrid extends Component {
    render() {
        const {correlationArrangements,lang} =this.props;
        let columns = [], data = [];
        if (correlationArrangements) {
            let j = 0;
            correlationArrangements.forEach(row=> {
                let i = 0, rowdata = {};
                row.forEach(clomun=> {
                    if (i == 0) {
                        rowdata.name = clomun;
                    } else {
                        rowdata['#' + i] = clomun;
                    }
                    if (j == 0) {
                        if (i == 0) {
                            columns.push({
                                title: lang.monitoringName,
                                dataIndex: 'name',
                                key: 'name',
                                width: 150
                            });
                        } else {
                            columns.push({
                                title: '#' + i,
                                dataIndex: '#' + i,
                                key: '#' + i,
                                width: 150
                            });
                        }
                    }
                    i++;
                });
                rowdata.key = j;
                data.push(rowdata);
                j++;
            });
        }
        const pagination = {
            pageSize: 50,
            total: data.length
        };
        let tableStyle = {
            height: 'calc(100vh - 310px)',
            minHeight: 300
        };
        const xValue = 150*columns.length;
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(data && data.length){
            tableParams = {
                columns: columns,
                dataSource: data,
                bodyStyle: tableStyle,
                pagination: pagination,
                scroll: {x:xValue,y:tableStyle.height}
            };
        }
        return <Table {...tableParams} size='middle'/>
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (nextProps.correlationArrangements != this.props.correlationArrangements && nextProps.correlationArrangements != undefined);
    }
}
export default reduxUtility.connectComponent({
    component: CorrelationArrangementGrid,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});