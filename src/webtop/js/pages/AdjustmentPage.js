/**
 * Created by Administrator on 2016-7-25.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';

import AdjustmentFormModal from '../components/AdjustmentFormModal';
import LoadingControl from 'LoadingControl';
import { Button, Table, Modal, Form, message } from 'antd';
const confirm = Modal.confirm;
const create = Form.create;

import * as adjustmentApi from '../apis/adjustmentApi';

class AdjustmentPage extends Component {
    constructor(props) {
        super(props);
        const { lang } = props;
        this.state = {
            dataSource: null,
            isLoading: true,
            modalVisible: false,
            formModalType: 'add',
            modalData: null,
            AdjustmentFormModal: create()(AdjustmentFormModal),
        };
        this.tableColumns = [
            {
                title: lang.adjustmentTime,
                dataIndex: 'time',
                width: 180,
            },
            {
                title: lang.shimAdjustedX,
                dataIndex: 'shimAdjustedX',
                width: 80,
            },
            {
                title: lang.shimAdjustedY,
                dataIndex: 'shimAdjustedY',
                width: 80,
            },
            {
                title: lang.shimAdjustedZ,
                dataIndex: 'shimAdjustedZ',
                width: 80,
            },
            {
                title: lang.shimTotalX,
                dataIndex: 'shimTotalX',
                width: 100,
            },
            {
                title: lang.shimTotalY,
                dataIndex: 'shimTotalY',
                width: 100,
            },
            {
                title: lang.shimTotalZ,
                dataIndex: 'shimTotalZ',
                width: 100,
            },
            {
                title: lang.operatorName,
                dataIndex: 'operatorName',
                width: 100,
            },
            {
                title: lang.code,
                dataIndex: 'nextCycleCode',
                width: 120,
            },
            {
                title: lang.adjustmentReason,
                dataIndex: 'reason',
                width: 200,
            },
        ];
    }

    render() {
        const { lang, appState } = this.props;
        const { dataSource, modalVisible, formModalType, modalData, AdjustmentFormModal, isLoading } = this.state;
        const tableStyle = {
            minHeight: 300,
            height: 'calc(100vh - 240px)',
        };
        if (isLoading) {
            return (
                <div className="v-relative-container">
                    <LoadingControl isLoading={isLoading} />
                </div>
            );
        }
        const columns = this.tableColumns;
        let btnDisabled = true;
        const isAdmin = webtopUtility.isAdminUser(appState);
        const sysPermission = webtopUtility.getSystemPermissions(appState);
        if (isAdmin || sysPermission['DeviceMonitoring'] != 1) {
            btnDisabled = false;
        }
        let tableParams = {
            columns: columns,
            dataSource: [],
            scroll: { x: 1140 },
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                bodyStyle: tableStyle,
                scroll: { x: 1140, y: tableStyle.height },
            };
        }
        return (
            <div className="v-relative-container">
                <div className="v-fixture-tools">
                    <div className="v-toolbar">
                        <Button onClick={this.handleShowAddAdjustmentModal.bind(this)} disabled={btnDisabled}>
                            {lang.addAdjustment}
                        </Button>
                        <Button onClick={this.handleShowEditAdjustmentModal.bind(this)} disabled={btnDisabled}>
                            {lang.menuItemEdit}
                        </Button>
                        <Button onClick={this.handleDeleteSelectedAdjustment.bind(this)} disabled={btnDisabled}>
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
                    <AdjustmentFormModal
                        visible={modalVisible}
                        formType={formModalType}
                        data={modalData}
                        onCancel={this.handleCancelAdjustmentFormModal.bind(this)}
                        onSave={this.handleSaveAdjustmentFormData.bind(this)}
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
        this.getAdjustmentDetailsOfFixture();
    }

    componentDidUpdate(nextProps) {
        const { fixtureId } = this.props.params;
        if (fixtureId != nextProps.params.fixtureId) {
            this.getAdjustmentDetailsOfFixture();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleShowAddAdjustmentModal() {
        this.setState({
            modalVisible: true,
            formModalType: 'add',
            AdjustmentFormModal: create()(AdjustmentFormModal),
        });
    }

    handleShowEditAdjustmentModal() {
        const { lang } = this.props;
        const { modalData } = this.state;
        if (modalData) {
            this.setState({
                modalVisible: true,
                formModalType: 'edit',
                AdjustmentFormModal: create()(AdjustmentFormModal),
            });
        } else {
            message.error(lang.noSelectedAdjustmentRecord);
        }
    }

    handleCancelAdjustmentFormModal() {
        this.setState({
            modalVisible: false,
        });
    }

    handleDeleteSelectedAdjustment() {
        const { modalData } = this.state;
        if (modalData) {
            const { lang } = this.props;
            confirm({
                title: lang.sureDeleteSelectedAdjustment,
                onOk: () => {
                    this.deleteNowSelectedAdjustment(modalData);
                },
                onCancel: () => {},
            });
        }
    }

    deleteNowSelectedAdjustment(modalData) {
        adjustmentApi
            .deleteAdjustment(modalData.key)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        modalData: null,
                    });
                    const { lang } = this.props;
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getAdjustmentDetailsOfFixture();
            })
            .catch((err) => {
                this.isMountedFlag && this.props.setError(err);
            });
    }

    handleTableRowClick(data) {
        const { modalData } = this.state;
        const rowData = !modalData || modalData.key != data.key ? data : null;
        this.setState({
            modalData: rowData,
        });
    }

    handleSaveAdjustmentFormData(values) {
        const { formModalType } = this.state;
        if (formModalType == 'add') {
            this.handleAddAdjustment(values);
        } else if (formModalType == 'edit') {
            this.handleEditAdjustment(values);
        }
    }

    handleAddAdjustment(data) {
        const { lang, setError } = this.props;
        const { fixtureId } = this.props.params;
        if (fixtureId) {
            let options = {
                fixtureId: fixtureId,
                operatorName: data.operatorName,
                shimAdjustedX: data.shimAdjustedX,
                shimAdjustedY: data.shimAdjustedY,
                shimAdjustedZ: data.shimAdjustedZ,
                shimTotalX: data.shimTotalX,
                shimTotalY: data.shimTotalY,
                shimTotalZ: data.shimTotalZ,
                reason: data.reason,
                nextCycleCode: data.nextCycleCode,
                operatedAt: data.operatedAt,
            };
            adjustmentApi
                .addAdjustment({ adjustment: options })
                .then(({ request, body }) => {
                    if (this.isMountedFlag) {
                        this.setState({
                            modalVisible: false,
                        });
                        message.success(lang.addSuccessfully);
                    }
                })
                .then(() => {
                    this.isMountedFlag && this.getAdjustmentDetailsOfFixture();
                })
                .catch((err) => {
                    this.isMountedFlag && setError(err);
                });
        } else {
            message.error(lang.noSelectedFixture);
        }
    }

    handleEditAdjustment(data) {
        const { lang, setError } = this.props;
        const { fixtureId } = this.props.params;
        if (fixtureId) {
            const { modalData } = this.state;
            let options = {
                fixtureAdjustmentId: modalData.id,
                adjustment: {
                    id: modalData.id,
                    fixtureId: fixtureId,
                    operatorName: data.operatorName,
                    shimAdjustedX: data.shimAdjustedX,
                    shimAdjustedY: data.shimAdjustedY,
                    shimAdjustedZ: data.shimAdjustedZ,
                    shimTotalX: data.shimTotalX,
                    shimTotalY: data.shimTotalY,
                    shimTotalZ: data.shimTotalZ,
                    reason: data.reason,
                    nextCycleCode: data.nextCycleCode,
                    operatedAt: data.operatedAt,
                },
            };
            adjustmentApi
                .editAdjustment(options)
                .then(({ request, body }) => {
                    if (this.isMountedFlag) {
                        this.setState({
                            modalVisible: false,
                        });
                        message.success(lang.editSuccessfully);
                    }
                })
                .then(() => {
                    this.isMountedFlag && this.getAdjustmentDetailsOfFixture();
                })
                .catch((err) => {
                    this.isMountedFlag && setError(err);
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

    getAdjustmentDetailsOfFixture() {
        const { fixtureId } = this.props.params;
        this.setState(
            {
                isLoading: true,
            },
            () => {
                adjustmentApi
                    .getAdjustmentDetails(fixtureId)
                    .then(({ request, body }) => {
                        let data = this.perfectAdjustment(body.adjustments);
                        if (this.isMountedFlag) {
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

    perfectAdjustment(data) {
        let adjustmentList = [];
        if (data) {
            adjustmentList = data;
            adjustmentList.forEach((item) => {
                let date = item.operatedAt ? DateTime.parse(item.operatedAt).toString() : '';
                item.key = item.id;
                item.time = date;
            });
        }
        return adjustmentList;
    }
}

AdjustmentPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: AdjustmentPage,
    stateProps: ['lang', 'appState'],
    actionProps: ['setError'],
});
