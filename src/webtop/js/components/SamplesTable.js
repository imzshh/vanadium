/**
 * Created by Administrator on 2016-6-29.
 */
import React, { Component } from 'react';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Table, Spin } from 'antd';

class SamplesTable extends Component {
    render() {
        let { lang, sampleList, pagination, height, parts, plants, params, appState } = this.props;
        const { partId } = params;
        const part = partId && parts.getById(partId);
        const hasSampleModifyPermission = part && webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'cycle', 'modify');
        const hasSampleDeletePermission = part && webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'cycle', 'delete');
        let tableHeight = 500;
        if (height) {
            tableHeight = height;
        }
        let columns = [
            {
                title: lang.measuringTime,
                key: 'measuringTime',
                dataIndex: 'measuringTime',
                width: '20%',
            },
            {
                title: lang.sampleCode,
                key: 'code',
                dataIndex: 'code',
                width: '20%',
            },
            {
                title: lang.samplesType,
                key: 'dataType',
                dataIndex: 'dataType',
                width: hasSampleModifyPermission || hasSampleDeletePermission ? '20%' : '30%',
            },
            {
                title: lang.allMonitoringCount,
                key: 'expectedPointsCount',
                dataIndex: 'expectedPointsCount',
                width: '15%',
            },
            {
                title: lang.actualMonitoringPointsCount,
                key: 'measuredPointsCount',
                dataIndex: 'measuredPointsCount',
                width: '15%',
            },
        ];
        if (hasSampleModifyPermission || hasSampleDeletePermission) {
            columns.push({
                title: lang.operation,
                render: (text, data, index) => {
                    return (
                        <span>
                            {hasSampleModifyPermission ? <a onClick={(e) => this.handleEditSample(e, data, index)}>{lang.edit}</a> : null}
                            {hasSampleDeletePermission ? (
                                <a style={{ marginLeft: 5 }} onClick={(e) => this.handleDelete(e, data, index)}>
                                    {lang.delete}
                                </a>
                            ) : null}
                        </span>
                    );
                },
                width: '10%',
            });
        }
        let dataType = {
            VectorAutomatic: lang.vectorAutomatic,
            VectorManual: lang.vectorManual,
            HaimaCmm: lang.haimaCmm,
            SaicCmmRtf: lang.saicCmmRtf,
            FawVwChengduDmo: lang.fawVwChengduDmo,
            FawVwChengduGapFlush: lang.fawVwChengduGapFlush,
            FawVwChengduCheckingFixture: lang.fawVwChengduCheckingFixture,
        };
        let samples = [];
        if (sampleList && sampleList.length) {
            sampleList.forEach((item, index) => {
                let extraAttributes = (item.detail && item.detail.extraAttributes) || {};
                let dateTime = item.measuredAt || item.startedAt;
                let time = dateTime ? DateTime.parse(dateTime).toString() : dateTime;
                let sampleItem = {
                    key: index,
                    id: item.id,
                    measuringTime: time,
                    code: item.code,
                    dataType: dataType[item.dataType || extraAttributes.DataFormat],
                    expectedPointsCount: item.expectedPointsCount || extraAttributes.ExpectedDimensionsCount,
                    measuredPointsCount: item.measuredPointsCount || extraAttributes.MeasuredDimensionsCount,
                };
                samples.push(sampleItem);
            });
        }
        let tableParams = {
            dataSource: [],
            columns: columns,
        };
        if (samples && samples.length) {
            const { onSelectRowKey, onPageChange } = this.props;
            tableParams = {
                dataSource: samples,
                pagination: pagination,
                scroll: { x: true, y: tableHeight },
                bodyStyle: { height: tableHeight },
                columns: columns,
                onRowClick: onSelectRowKey,
                onChange: onPageChange,
            };
        }
        return <Table size="middle" {...tableParams} />;
    }

    handleDelete(e, data) {
        e = e || window.event;
        e.stopPropagation();
        const { onDelete, pagination } = this.props;
        const { current, pageSize, total } = pagination;
        let pageNum = current;
        if (pageSize * (current - 1) == total) {
            pageNum = current - 1;
        }
        onDelete && onDelete(data.id, pageNum);
    }

    handleEditSample(e, data) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        const { onEdit } = this.props;
        onEdit && onEdit(data.id);
    }
}

export default reduxUtility.connectComponent({
    component: SamplesTable,
    stateProps: ['lang', 'parts', 'plants', 'appState'],
    actionProps: [],
});
