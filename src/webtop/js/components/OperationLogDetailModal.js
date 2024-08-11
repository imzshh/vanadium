/**
 * Created by spicy on 2017-01-18.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as dimensionsApi from '../apis/dimensionsApi';

import ModalControl from './ModalControl';
import { Form, Input, Modal, Radio, Table, Row, Col, Collapse, Menu, message } from 'antd';
const Panel = Collapse.Panel;
const MenuItem = Menu.Item;

class OperationLogDetailModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            beforeModifyDimensionsOfRegion: null,
            afterModifyDimensionsOfRegion: null,
        };
    }

    render() {
        const { visible, operationLogDetail, lang } = this.props;
        const { getFieldDecorator } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 14 },
        };
        if (!operationLogDetail || !visible) {
            return null;
        }
        const columns = [
            {
                title: lang.updateContent,
                dataIndex: 'updateContent',
                key: 'updateContent',
            },
            {
                title: lang.beforeUpdate,
                dataIndex: 'beforeUpdate',
                key: 'beforeUpdate',
            },
            {
                title: lang.afterUpdate,
                dataIndex: 'afterUpdate',
                key: 'afterUpdate',
            },
        ];

        let dataSource = this.getDataSourceByOperationLogDetail(operationLogDetail);
        return (
            <ModalControl maskClosable={false} onOk={this.handleShowModal.bind(this)} onCancel={this.handleHideModal.bind(this)} visible={visible}>
                <Table dataSource={dataSource} columns={columns} pagination={false} />
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillUpdate(nextProps, nextState) {
        const { visible, operationLogType, operationLogDetail } = nextProps;
        if (visible && nextProps.visible != this.props.visible) {
            if (operationLogType == 'Region') {
                let beforeModifyObject = operationLogDetail.beforeModifyObject || {};
                let afterModifyObject = operationLogDetail.afterModifyObject || {};
                if (beforeModifyObject.dimensionIds) {
                    dimensionsApi
                        .listDimensions({ dimensionIds: beforeModifyObject.dimensionIds })
                        .then(({ response, body }) => {
                            this.setState({
                                beforeModifyDimensionsOfRegion: body.dimensions,
                            });
                        })
                        .catch((error) => {
                            message.error(err.message);
                        });
                } else {
                    this.setState({
                        beforeModifyDimensionsOfRegion: [],
                    });
                }
                if (afterModifyObject.dimensionIds) {
                    dimensionsApi
                        .listDimensions({ dimensionIds: afterModifyObject.dimensionIds })
                        .then(({ response, body }) => {
                            this.setState({
                                afterModifyDimensionsOfRegion: body.dimensions,
                            });
                        })
                        .catch((error) => {
                            message.error(err.message);
                        });
                } else {
                    this.setState({
                        afterModifyDimensionsOfRegion: [],
                    });
                }
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleShowModal() {
        if (this.props.onIsShowModal) {
            this.props.onIsShowModal(false);
        }
    }

    handleHideModal() {
        if (this.props.onIsShowModal) {
            this.props.onIsShowModal(false);
        }
    }

    getDataSourceByOperationLogDetail(operationLogDetail) {
        const { operationLogType, lang } = this.props;
        let dataSource = [];
        let beforeModifyObject = operationLogDetail.beforeModifyObject || {};
        let afterModifyObject = operationLogDetail.afterModifyObject || {};
        const { beforeModifyDimensionsOfRegion, afterModifyDimensionsOfRegion } = this.state;

        switch (operationLogType) {
            case 'Model':
                dataSource = [
                    {
                        key: '1',
                        updateContent: lang.name,
                        beforeUpdate: beforeModifyObject.code,
                        afterUpdate: afterModifyObject.code,
                    },
                ];
                break;
            case 'Dimension':
                dataSource = [
                    {
                        key: '1',
                        updateContent: lang.name,
                        beforeUpdate: beforeModifyObject.code,
                        afterUpdate: afterModifyObject.code,
                    },
                    {
                        key: '2',
                        updateContent: lang.theoreticalValue,
                        beforeUpdate: beforeModifyObject.nominal,
                        afterUpdate: afterModifyObject.nominal,
                    },
                    {
                        key: '3',
                        updateContent: lang.description,
                        beforeUpdate: beforeModifyObject.description,
                        afterUpdate: afterModifyObject.description,
                    },
                    {
                        key: '4',
                        updateContent: lang.monitoringLevel,
                        beforeUpdate: beforeModifyObject.monitoring_level,
                        afterUpdate: afterModifyObject.monitoring_level,
                    },
                    {
                        key: '5',
                        updateContent: lang.trendUpperLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'TrendUpper'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'TrendUpper'),
                    },
                    {
                        key: '6',
                        updateContent: lang.trendLowerLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'TrendLower'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'TrendLower'),
                    },
                    {
                        key: '7',
                        updateContent: lang.specUpperLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'SpecUpper'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'SpecUpper'),
                    },
                    {
                        key: '8',
                        updateContent: lang.specLowerLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'SpecLower'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'SpecLower'),
                    },
                    {
                        key: '9',
                        updateContent: lang.rejectUpperLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'RejectUpper'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'RejectUpper'),
                    },
                    {
                        key: '10',
                        updateContent: lang.rejectLowerLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'RejectLower'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'RejectLower'),
                    },
                    {
                        key: '11',
                        updateContent: lang.cpUpperLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'CpUpper'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'CpUpper'),
                    },
                    {
                        key: '12',
                        updateContent: lang.cpLowerLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'CpLower'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'CpLower'),
                    },
                    {
                        key: '13',
                        updateContent: lang.cpkUpperLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'CpkUpper '),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'CpkUpper'),
                    },
                    {
                        key: '14',
                        updateContent: lang.cpkLowerLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'CpkLower'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'CpkLower'),
                    },
                    {
                        key: '15',
                        updateContent: lang.sixUpperLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'SixSigmaUpper'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'SixSigmaUpper'),
                    },
                    {
                        key: '16',
                        updateContent: lang.sixLowerLimit,
                        beforeUpdate: this.getTolerancesValueByCode(beforeModifyObject.tolerances, 'SixSigmaLower'),
                        afterUpdate: this.getTolerancesValueByCode(afterModifyObject.tolerances, 'SixSigmaLower'),
                    },
                ];
                break;
            case 'Group':
                dataSource = [
                    {
                        key: '1',
                        updateContent: lang.name,
                        beforeUpdate: beforeModifyObject.code,
                        afterUpdate: afterModifyObject.code,
                    },
                ];
                break;
            case 'Region':
                let newBeforeModifyDimensions = this.getModifyDimensionsOfRegion(beforeModifyDimensionsOfRegion);
                let newAfterModifyDimensions = this.getModifyDimensionsOfRegion(afterModifyDimensionsOfRegion);
                dataSource = [
                    {
                        key: '1',
                        updateContent: lang.name,
                        beforeUpdate: beforeModifyObject.code,
                        afterUpdate: afterModifyObject.code,
                    },
                    {
                        key: '2',
                        updateContent: lang.dimension,
                        beforeUpdate: newBeforeModifyDimensions,
                        afterUpdate: newAfterModifyDimensions,
                    },
                ];
                break;
            case 'AlarmRule':
                dataSource = [
                    {
                        key: '1',
                        updateContent: lang.name,
                        beforeUpdate: beforeModifyObject.name,
                        afterUpdate: afterModifyObject.name,
                    },
                    {
                        key: '2',
                        updateContent: lang.informUser,
                        beforeUpdate: jsonUtility.stringify(beforeModifyObject.followers || ''),
                        afterUpdate: jsonUtility.stringify(afterModifyObject.followers || ''),
                    },
                    {
                        key: '3',
                        updateContent: lang.monitoringPoints,
                        beforeUpdate: jsonUtility.stringify(beforeModifyObject.conditions || ''),
                        afterUpdate: jsonUtility.stringify(afterModifyObject.conditions || ''),
                    },
                ];
                break;
            case 'Fixture':
                dataSource = [
                    {
                        key: '1',
                        updateContent: lang.name,
                        beforeUpdate: beforeModifyObject.name,
                        afterUpdate: afterModifyObject.name,
                    },
                ];
                break;
            case 'Station':
                dataSource = [
                    {
                        key: '1',
                        updateContent: lang.name,
                        beforeUpdate: beforeModifyObject.name,
                        afterUpdate: afterModifyObject.name,
                    },
                ];
                break;
            case 'SystemSettings':
                dataSource = [
                    {
                        key: '1',
                        updateContent: lang.smtpServer,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'smtp_server'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'smtp_server'),
                    },
                    {
                        key: '2',
                        updateContent: lang.smtpPort,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'smtp_port'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'smtp_port'),
                    },
                    {
                        key: '3',
                        updateContent: lang.smtpEnableSsl,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'smtp_enable_ssl'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'smtp_enable_ssl'),
                    },
                    {
                        key: '4',
                        updateContent: lang.smtpUserName,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'smtp_user_name'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'smtp_user_name'),
                    },
                    {
                        key: '5',
                        updateContent: lang.smtpPassword,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'smtp_password'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'smtp_password'),
                    },
                    {
                        key: '6',
                        updateContent: lang.smtpEmail,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'smtp_email'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'smtp_email'),
                    },
                    {
                        key: '7',
                        updateContent: lang.smtpDisplayName,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'smtp_display_name'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'smtp_display_name'),
                    },
                    {
                        key: '8',
                        updateContent: lang.smsPort,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'sms_port'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'sms_port'),
                    },
                    {
                        key: '9',
                        updateContent: lang.smsBaudRate,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'sms_baud_rate'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'sms_baud_rate'),
                    },
                    {
                        key: '10',
                        updateContent: lang.measurementFilesBackupLocation,
                        beforeUpdate: this.getSettingValueByName(beforeModifyObject, 'measurement_files_backup_location'),
                        afterUpdate: this.getSettingValueByName(afterModifyObject, 'measurement_files_backup_location'),
                    },
                ];
                break;
        }
        return dataSource;
    }

    getTolerancesValueByCode(tolerances, name) {
        let value = 0;
        if (!tolerances || tolerances.length < 1) {
            return value;
        }
        tolerances.forEach((tolerance) => {
            if (tolerance.code.toLowerCase() == name.toLowerCase()) {
                value = tolerance.value;
            }
        });
        return value;
    }

    getModifyDimensionsOfRegion(modifyDimensions) {
        const { lang } = this.props;
        let dimensions = [];
        if (modifyDimensions) {
            dimensions = modifyDimensions;
        }
        const loopPointsList = (data) =>
            data.map((item) => {
                return <MenuItem key={item.id}>{item.name}</MenuItem>;
            });
        let newModifyDimensions = (
            <Row type="flex" justify="start">
                <Col span="7">
                    <Menu selectedKeys={['1']} style={{ width: 300 }}>
                        {loopPointsList(dimensions)}
                    </Menu>
                </Col>
            </Row>
        );
        return newModifyDimensions;
    }

    getSettingValueByName(settings, name) {
        const { lang } = this.props;
        if (!settings) {
            return;
        }
        let value = null;
        settings.forEach((setting) => {
            if (setting.name == name) {
                value = setting.value;
            }
        });
        return value;
    }
}

OperationLogDetailModal = Form.create()(OperationLogDetailModal);

export default reduxUtility.connectComponent({
    component: OperationLogDetailModal,
    stateProps: ['lang'],
    actionProps: [],
});
