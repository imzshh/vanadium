/**
 * Created by idas on 2016/8/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Table } from 'antd';

class CorrelationDimensionsTable extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedRowKeys: [],
        };
    }

    render() {
        const { lang, data } = this.props;
        const { selectedRowKeys } = this.state;
        const columns = [
            {
                title: lang.monitoring,
                dataIndex: 'dimensionMappingName',
                width: 210,
            },
            {
                title: lang.deviation,
                dataIndex: 'averageDifference',
                width: 80,
            },
            {
                title: lang.correlationCoefficient,
                dataIndex: 'correlation',
                width: 90,
            },
        ];
        let dataSource = [];
        if (data) {
            data.forEach((item) => {
                let obj = {
                    key: `${item.dimensionId1}_${item.dimensionId2}`,
                    dimensionMappingName: item.dimensionMappingName,
                    averageDifference: item.averageDifference,
                    correlation: item.correlation,
                };
                dataSource.push(obj);
            });
        }
        const rowSelection = {
            selectedRowKeys: selectedRowKeys,
            onChange: this.handleSelectedRows.bind(this),
        };
        let tableStyle = {
            height: 'calc(100vh - 210px)',
            minHeight: 300,
        };
        let tableParams = {
            dataSource: [],
            columns: columns,
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                dataSource: dataSource,
                columns: columns,
                bodyStyle: tableStyle,
                rowSelection: rowSelection,
                scroll: { x: 380, y: tableStyle.height },
            };
        }
        return <Table {...tableParams} size="middle" pagination={false} />;
    }

    componentWillReceiveProps(nextProps, nextState) {
        if (nextProps.data != this.props.data) {
            this.setState({
                selectedRowKeys: [],
            });
        }
    }

    handleSelectedRows(keys) {
        const { onChange } = this.props;
        this.setState({
            selectedRowKeys: keys,
        });
        if (onChange) {
            let selectedKeys = this.trimSelectedRowsKey(keys);
            onChange(selectedKeys);
        }
    }

    trimSelectedRowsKey(keys) {
        let selectedRows = [];
        keys.forEach((key) => {
            let array = key.split('_');
            let obj = {
                dimensionId1: array[0],
                dimensionId2: array[1],
            };
            selectedRows.push(obj);
        });
        return selectedRows;
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationDimensionsTable,
    stateProps: ['lang'],
    actionProps: [],
});
