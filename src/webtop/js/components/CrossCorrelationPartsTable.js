/**
 * Created by idas on 2016/8/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { message, Table } from 'antd';

class CrossCorrelationPartsTable extends Component {
    render() {
        const { columns = [], dataSource = [] } = this.trimData();

        let tableStyle = {
            height: 'calc((100vh - 390px)/2)',
            minHeight: 150,
        };
        let tableParams = {
            dataSource: [],
            columns: columns,
        };
        let xValue = 0;
        if (columns) {
            const columnLength = columns.length;
            xValue = 120 + 80 * (columnLength - 1);
        }
        if (dataSource && dataSource.length) {
            tableParams = {
                dataSource: dataSource,
                columns: columns,
                bodyStyle: tableStyle,
                scroll: { x: xValue, y: tableStyle.height },
            };
        }
        return <Table {...tableParams} size="middle" pagination={false} />;
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.data != this.props.data;
    }

    trimData() {
        const { lang, data } = this.props;
        let columns = [],
            dataSource = [];
        if (data) {
            const { dimensions, cycles, metrics } = data;
            if (!cycles.length) {
                return;
            }
            columns = this.getCycleData(cycles);
            const metricObj = this.getMetricData(metrics);
            dimensions &&
                dimensions.forEach((dimension) => {
                    let dataSourceObj = {
                        key: dimension.id,
                        name: dimension.name,
                    };
                    if (metricObj['dimension_' + dimension.id]) {
                        dataSourceObj = Object.assign({}, dataSourceObj, metricObj['dimension_' + dimension.id]);
                    }
                    dataSource.push(dataSourceObj);
                });
        }
        return { columns, dataSource };
    }

    getCycleData(cycles) {
        const { lang, cycleIds } = this.props;
        const columns = [
            {
                title: lang.monitoring,
                dataIndex: 'name',
                width: 120,
            },
        ];
        const cycleJson = {};
        cycles &&
            cycles.forEach((cycle) => {
                const key = 'cycle_' + cycle.id;
                cycleJson[key] = {
                    title: cycle.code,
                    dataIndex: 'cycle_' + cycle.id,
                    width: 80,
                };
            });
        cycleIds &&
            cycleIds.forEach((item) => {
                columns.push(cycleJson['cycle_' + item]);
            });
        return columns;
    }

    getMetricData(metrics) {
        const metricObj = {};
        metrics &&
            metrics.forEach((metric) => {
                let dimensionObj = metricObj['dimension_' + metric.dimensionId];
                if (!dimensionObj) {
                    dimensionObj = {};
                }
                dimensionObj['cycle_' + metric.cycleId] = metric.deviation;
                metricObj['dimension_' + metric.dimensionId] = dimensionObj;
            });
        return metricObj;
    }
}

export default reduxUtility.connectComponent({
    component: CrossCorrelationPartsTable,
    stateProps: ['lang'],
    actionProps: [],
});
