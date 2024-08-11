/**
 * Created by Administrator on 2016-7-25.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';

import CalibrationFormModal from '../components/CalibrationFormModal';
import LoadingControl from 'LoadingControl';
import { Button, Table, Modal, Form, message } from 'antd';
const confirm = Modal.confirm;
const create = Form.create;

import * as calibrationApi from '../apis/calibrationApi';

class CalibrationPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            dataSource: null,
            isLoading: true,
            modalVisible: false,
            formModalType: 'add',
            modalData: null,
            CalibrationFormModal: create()(CalibrationFormModal),
        };
    }

    render() {
        const { lang, appState } = this.props;
        const { dataSource, modalVisible, formModalType, modalData, CalibrationFormModal, isLoading } = this.state;
        const tableStyle = {
            minHeight: 300,
            height: 'calc(100vh - 250px)',
        };
        if (isLoading) {
            return (
                <div className="v-relative-container">
                    <LoadingControl isLoading={isLoading} />
                </div>
            );
        }
        let columns = [
            {
                title: lang.calibrationTime,
                dataIndex: 'time',
                width: 200,
            },
            {
                title: 'X',
                dataIndex: 'calibratedX',
                width: 100,
            },
            {
                title: 'Y',
                dataIndex: 'calibratedY',
                width: 100,
            },
            {
                title: 'Z',
                dataIndex: 'calibratedZ',
                width: 100,
            },
        ];
        let btnDisabled = true;
        const isAdmin = webtopUtility.isAdminUser(appState);
        const sysPermission = webtopUtility.getSystemPermissions(appState);
        if (isAdmin || sysPermission['DeviceMonitoring'] != 1) {
            btnDisabled = false;
        }
        let tableParams = {
            columns: columns,
            dataSource: [],
            scroll: { x: 500 },
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                bodyStyle: tableStyle,
                scroll: { x: 500, y: tableStyle.height },
            };
        }
        return (
            <div className="v-relative-container">
                <div className="v-fixture-tools">
                    <div className="v-toolbar">
                        <Button onClick={this.handleShowAddCalibrationModal.bind(this)} disabled={btnDisabled}>
                            {lang.addCalibration}
                        </Button>
                        <Button onClick={this.handleShowEditCalibrationModal.bind(this)} disabled={btnDisabled}>
                            {lang.menuItemEdit}
                        </Button>
                        <Button onClick={this.handleDeleteSelectedCalibration.bind(this)} disabled={btnDisabled}>
                            {lang.delete}
                        </Button>
                    </div>
                </div>
                <div className="v-fixture-content" ref="tableContent">
                    <Table
                        {...tableParams}
                        pagination={false}
                        onRowClick={this.handleTableRowClick.bind(this)}
                        size="middle"
                        rowClassName={this.settingRowStyle.bind(this)}
                    />
                    <CalibrationFormModal
                        visible={modalVisible}
                        formType={formModalType}
                        data={modalData}
                        onCancel={this.handleCancelCalibrationFormModal.bind(this)}
                        onSave={this.handleSaveCalibrationFormData.bind(this)}
                    />
                </div>
            </div>
        );
    }

    componentWillMount() {
        const { appState } = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if (isLite) {
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getCalibrationDetailsOfFixture();
    }

    componentDidUpdate(nextProps) {
        const { fixtureId } = nextProps.params;
        if (fixtureId != this.props.params.fixtureId) {
            this.getCalibrationDetailsOfFixture();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleShowAddCalibrationModal() {
        this.setState({
            modalVisible: true,
            formModalType: 'add',
            CalibrationFormModal: create()(CalibrationFormModal),
        });
    }

    handleShowEditCalibrationModal() {
        const { lang } = this.props;
        const { modalData } = this.state;
        if (modalData) {
            this.setState({
                modalVisible: true,
                formModalType: 'edit',
                CalibrationFormModal: create()(CalibrationFormModal),
            });
        } else {
            message.error(lang.noSelectedCalibrationRecord);
        }
    }

    handleCancelCalibrationFormModal() {
        this.setState({
            modalVisible: false,
        });
    }

    handleDeleteSelectedCalibration() {
        const { modalData } = this.state;
        if (modalData) {
            const { lang } = this.props;
            confirm({
                title: lang.sureDeleteSelectedCalibration,
                onOk: () => {
                    this.deleteNowSelectedCalibration(modalData);
                },
                onCancel: () => {},
            });
        }
    }

    deleteNowSelectedCalibration(modalData) {
        calibrationApi
            .deleteCalibration(modalData.key)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    const { lang } = this.props;
                    message.success(lang.deletedSuccessfully);
                    this.setState({
                        modalData: null,
                    });
                }
            })
            .then(() => {
                this.isMountedFlag && this.getCalibrationDetailsOfFixture();
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    handleTableRowClick(data) {
        const { modalData } = this.state;
        const rowData = !modalData || modalData.key != data.key ? data : null;
        this.setState({
            modalData: rowData,
        });
    }

    handleSaveCalibrationFormData(values) {
        const { formModalType } = this.state;
        if (formModalType == 'add') {
            this.handleAddCalibration(values);
        } else if (formModalType == 'edit') {
            this.handleEditCalibration(values);
        }
    }

    handleAddCalibration(data) {
        const { lang } = this.props;
        const { fixtureId } = this.props.params;
        if (fixtureId) {
            let options = {
                fixtureId: fixtureId,
                operatorName: data.operatorName,
                calibratedX: data.calibratedX,
                calibratedY: data.calibratedY,
                calibratedZ: data.calibratedZ,
                operatedAt: data.operatedAt,
            };
            calibrationApi
                .addCalibration({ calibration: options })
                .then(({ request, body }) => {
                    if (this.isMountedFlag) {
                        this.setState({
                            modalVisible: false,
                        });
                        message.success(lang.addSuccessfully);
                    }
                })
                .then(() => {
                    this.isMountedFlag && this.getCalibrationDetailsOfFixture();
                })
                .catch((err) => {
                    this.props.setError(err);
                });
        } else {
            message.error(lang.noSelectedFixture);
        }
    }

    handleEditCalibration(data) {
        const { lang } = this.props;
        const { fixtureId } = this.props.params;
        if (fixtureId) {
            const { modalData } = this.state;
            let options = {
                fixtureCalibrationId: modalData.id,
                calibration: {
                    id: modalData.id,
                    fixtureId: fixtureId,
                    operatorName: data.operatorName,
                    calibratedX: data.calibratedX,
                    calibratedY: data.calibratedY,
                    calibratedZ: data.calibratedZ,
                    operatedAt: data.operatedAt,
                },
            };
            calibrationApi
                .editCalibration(options)
                .then(({ request, body }) => {
                    if (this.isMountedFlag) {
                        this.setState({
                            modalVisible: false,
                        });
                        message.success(lang.editSuccessfully);
                    }
                })
                .then(() => {
                    this.isMountedFlag && this.getCalibrationDetailsOfFixture();
                })
                .catch((err) => {
                    this.props.setError(err);
                });
        } else {
            message.error(lang.noSelectedFixture);
        }
    }

    settingRowStyle(value) {
        const { modalData } = this.state;
        if (modalData) {
            let className = '';
            if (modalData.key == value.key) {
                className = 'v-table-tr';
            }
            return className;
        }
    }

    getCalibrationDetailsOfFixture() {
        const { fixtureId } = this.props.params;
        this.setState(
            {
                isLoading: true,
            },
            () => {
                calibrationApi
                    .getCalibrationDetails(fixtureId)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            const data = this.perfectCalibration(body.calibrations);
                            this.setState({
                                dataSource: data,
                                isLoading: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }

    perfectCalibration(data) {
        let calibrationList = [];
        if (data) {
            calibrationList = data;
            calibrationList.forEach((item) => {
                let date = item.operatedAt ? DateTime.parse(item.operatedAt).toString() : '';
                item.key = item.id;
                item.time = date;
            });
        }
        return calibrationList;
    }
}

CalibrationPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: CalibrationPage,
    stateProps: ['lang', 'appState'],
    actionProps: ['setError'],
});
