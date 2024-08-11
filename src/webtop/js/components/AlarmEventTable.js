/**
 * Created by benyue.liu on 2017/4/2.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import { Table } from 'antd';

class AlarmEventTable extends Component {
    render() {
        const { tableData, lang } = this.props;
        let columns = [
            {
                title: lang.sampleCode,
                dataIndex: 'code',
                width: 200,
            },
            {
                title: lang.measuringTime,
                dataIndex: 'finishedAt',
                width: 200,
            },
            {
                title: lang.dimensionCode,
                dataIndex: 'dimensionCode',
                width: 200,
            },
            {
                title: lang.alarmConditionCategory,
                dataIndex: 'alarmConditionCategory',
                width: 200,
            },
            {
                title: lang.alarmContent,
                dataIndex: 'content',
                width: 500,
            },
        ];
        let dataSource = [];
        let pagination = {
            current: 1,
            pageSize: 50,
            total: 0,
        };
        if (tableData) {
            let alarmEvents = tableData && tableData.list;
            if (alarmEvents) {
                alarmEvents.forEach((item) => {
                    let finishedAt = item.createdAt ? DateTime.parse(item.createdAt).toString() : '';
                    let alarmEventDetail = item.detail;
                    let obj = {
                        finishedAt: finishedAt,
                        code: alarmEventDetail.cycleCode,
                        dimensionCode: alarmEventDetail.dimensionCode,
                        alarmConditionCategory: item.category,
                        content: lang.deviation + ': ' + alarmEventDetail.deviation + ', ' + alarmEventDetail.description,
                        key: item.cycleId + '-' + item.targetId,
                    };
                    dataSource.push(obj);
                });
            }
            pagination = {
                current: tableData.pageNum,
                pageSize: tableData.pageSize,
                total: tableData.totalCount,
            };
        }
        let tableStyle = {
            height: 'calc(100vh - 230px)',
            minHeight: 300,
        };
        let tableParams = {
            columns: columns,
            dataSource: [],
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                bodyStyle: tableStyle,
                scroll: { x: 1300, y: tableStyle.height },
                pagination: pagination,
            };
        }
        return <Table {...tableParams} size="middle" onChange={this.handleSelectPage.bind(this)} />;
    }

    shouldComponentUpdate(nextProps, nextState) {
        return this.props.tableData != nextProps.tableData;
    }

    handleSelectPage(e) {
        const { onSelect } = this.props;
        onSelect && onSelect(e);
    }
}

export default reduxUtility.connectComponent({
    component: AlarmEventTable,
    stateProps: ['appState', 'lang', 'regions', 'parts'],
    actionProps: ['getModelDetailRequest'],
});
