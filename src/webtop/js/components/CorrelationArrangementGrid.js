/**
 * Created by jianglei on 2016/4/27.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import { Table } from 'antd';

class CorrelationArrangementGrid extends Component {
    render() {
        const { dataSource, lang } = this.props;

        let columns = [],
            maxRow = null,
            data = [];
        if (dataSource) {
            dataSource.forEach((row, rowIndex) => {
                let rowData = {};

                maxRow = !maxRow || row.length > maxRow.length ? row : maxRow;

                row.forEach((column, columnIndex) => {
                    const key = '#' + columnIndex;
                    if (columnIndex == 0) {
                        rowData.name = column;
                    } else {
                        rowData[key] = column;
                    }
                });
                rowData.key = rowIndex;
                data.push(rowData);
            });
        }

        maxRow &&
            maxRow.forEach((col, colIndex) => {
                const key = '#' + colIndex;
                if (colIndex == 0) {
                    columns.push({
                        title: lang.monitoringName,
                        dataIndex: 'name',
                        key: 'name',
                        width: 160,
                    });
                } else {
                    columns.push({
                        title: key,
                        dataIndex: key,
                        key: key,
                        width: 160,
                    });
                }
            });

        const pagination = {
            pageSize: 50,
            total: data.length,
        };
        let tableStyle = {
            height: 'calc(100vh - 310px)',
            minHeight: 300,
        };
        const xValue = 160 * columns.length;
        let tableParams = {
            columns: columns,
            dataSource: [],
        };
        if (data && data.length) {
            tableParams = {
                columns: columns,
                dataSource: data,
                bodyStyle: tableStyle,
                pagination: pagination,
                scroll: { x: xValue, y: tableStyle.height },
            };
        }

        return <Table {...tableParams} size="middle" />;
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.dataSource != this.props.dataSource;
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationArrangementGrid,
    stateProps: ['lang'],
    actionProps: [],
});
