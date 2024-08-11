/**
 * Created by benyue.liu on 2017/2/6.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Menu, Modal, Button, Tooltip, Form, Input, InputNumber, Card, Table, Checkbox, Row, Col, message } from 'antd';

class DimensionAlarmTable extends Component {
    render() {
        const { lang, tableData } = this.props;
        const pointsColumns = [
            {
                title: lang.monitoring,
                dataIndex: 'pointName',
                width: 150,
            },
            {
                title: lang.alarmCondition,
                dataIndex: 'alarmRule',
                render: (text, data, index) => {
                    return (
                        <Tooltip title={data.alarmRule}>
                            <span className="v-text-overflow" style={{ width: 225 }}>
                                {data.alarmRule}
                            </span>
                        </Tooltip>
                    );
                },
                width: 240,
            },
            {
                title: lang.operation,
                render: (text, data, index) => {
                    return (
                        <span>
                            <a onClick={this.handleSettingPoint.bind(this, data, index)}>{lang.setting}</a>
                            <span className="ant-divider"></span>
                            <a onClick={this.handleDeletePoint.bind(this, data, index)}>{lang.delete}</a>
                        </span>
                    );
                },
                width: 110,
            },
        ];
        let pointsDataSource = [];
        if (tableData) {
            tableData.forEach((point, index) => {
                let alarmRule = this.alarmConditionDescription(point);
                let pointName = this.getPointName(point.targetId);
                let obj = {
                    key: index,
                    targetId: point.targetId,
                    point: point,
                    alarmRule: alarmRule,
                    pointName: pointName,
                };
                pointsDataSource.push(obj);
            });
        }
        let pointsTableParams = {
            columns: pointsColumns,
            dataSource: [],
        };
        if (pointsDataSource && pointsDataSource.length) {
            pointsTableParams = {
                columns: pointsColumns,
                dataSource: pointsDataSource,
                bodyStyle: { maxHeight: 200 },
                scroll: { x: false, y: true },
            };
        }
        return <Table pagination={false} size="middle" style={{ height: 'auto', margin: '-24px' }} {...pointsTableParams} />;
    }

    componentDidMount() {
        const { getModelDetailRequest, parts } = this.props;
        const { partId } = this.props.params;
        if (!partId) {
            return null;
        }
        const model = parts.getById(partId);
        if (model) {
            const dimensions = model.get('dimensions');
            if (dimensions && dimensions.count()) {
                getModelDetailRequest({ modelId: partId });
            }
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.tableData != this.props.tableData || nextProps.lang != this.props.lang || nextProps.dimensions != this.props.dimensions;
    }

    handleSettingPoint(data, index) {
        const { onSet } = this.props;
        onSet && onSet(data, index);
    }

    handleDeletePoint(data, index) {
        const { onDelete } = this.props;
        onDelete && onDelete(data, index);
    }

    getPointName(id) {
        const { partId } = this.props.params;
        if (!partId) {
            return null;
        }
        const { parts } = this.props;
        const model = parts.getById(partId);
        let dimensions = [];
        if (model) {
            dimensions = model.get('dimensions');
        }
        let pointName = '';
        if (dimensions && dimensions.count()) {
            dimensions.forEach((dimension) => {
                let featureName = dimension.get('code');
                if (dimension.get('id') == id) {
                    pointName = featureName;
                }
            });
        }
        return pointName;
    }

    alarmConditionDescription(point) {
        let description = '';
        const { lang } = this.props;
        if (point) {
            if (point.category == 'Sigma') {
                description = `${lang.sigmaAlarm}。sigma${lang.alarmLine}：${point.detail.limit || 0}；${lang.samplesCount}：${
                    point.detail.amountOfCycles || 0
                }`;
            } else if (point.category == 'sixSigma') {
                description = `${lang.sixSigmaAlarm}。6sigma${lang.settingValue}：${point.detail.limit || 0}；${lang.samplesCount}：${
                    point.detail.amountOfCycles || 0
                }`;
            } else if (point.category == 'deviation') {
                let upperLimit = point.detail.upperLimitCode;
                let lowerLimit = point.detail.lowerLimitCode;
                let repeatability = `${lang.once}${lang.trigger}${lang.immediate}${lang.warn}`;
                if (!upperLimit) {
                    upperLimit = point.detail.upperLimit || 0;
                }
                if (!lowerLimit) {
                    lowerLimit = point.detail.lowerLimit || 0;
                }
                if (point.detail.repeatability != 'once' && point.detail.recurrence == point.detail.backtracking) {
                    if (point.detail.backtracking != 1) {
                        repeatability = `${lang.continuous}${lang.trigger}${point.detail.backtracking || 0}${lang.frequency}${lang.immediate}${lang.warn}`;
                    } else {
                        repeatability = `${lang.continuous}${point.detail.backtracking}${lang.frequency}${lang.in}，${lang.trigger}${point.detail.recurrence}${lang.frequency}${lang.immediate}${lang.warn}`;
                    }
                }
                description = `${lang.deviationAlarm}。${lang.upperLimit}：${upperLimit}；${lang.lowerLimit}：${lowerLimit}；${repeatability}`;
            } else if (point.category == 'distribution') {
                const limitValue = point.detail.limit ? point.detail.limit * 100 : 0;
                description = `${lang.percentageAlarm}。${lang.percentage}${lang.settingValue}：${limitValue}%；${lang.samplesCount}：${
                    point.detail.amountOfCycles || 0
                }`;
            } else if (point.category == 'average') {
                let centerLine = ``;
                if (point.detail.groupBy == 'amount') {
                    let groupMethod = '';
                    if (point.detail.groupMethod == 'moving') {
                        groupMethod = lang.calculateOfMove;
                    } else if (point.detail.groupMethod == 'segmented') {
                        groupMethod = lang.sectionalizedCalculate;
                    }
                    centerLine = `${lang.centreLine}${lang.statisticType}：${groupMethod}；${lang.samplesCount}：${point.detail.capacityOfGroup || 0}`;
                } else if (point.detail.groupBy == 'period') {
                    centerLine = `${lang.centreLine}${lang.statisticPeriod}：${point.detail.periodType}`;
                }
                description = centerLine
                    ? `${lang.centreLineAlarm}。${centerLine}；${lang.alarmValue}：${point.detail.limit || 0}`
                    : `${lang.centreLineAlarm}。${lang.alarmValue}：${point.detail.limit || 0}`;
            } else if (point.category == 'processControl') {
                description = `${lang.processControlAlarm}。`;
            }
        }
        return description;
    }
}

export default reduxUtility.connectComponent({
    component: DimensionAlarmTable,
    stateProps: ['lang', 'appState', 'parts', 'regions'],
    actionProps: ['getModelDetailRequest'],
});
