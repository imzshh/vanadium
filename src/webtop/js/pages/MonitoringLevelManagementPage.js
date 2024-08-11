/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import ModalControl from '../components/ModalControl';
import { Button, Form, Input, Table, message, Modal } from 'antd';
const confirm = Modal.confirm;
const FormItem = Form.Item;

import * as monitoringLevelApi from '../apis/monitoringLevelApi';

class MonitoringLevelManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            monitoringLevels: [],
            monitoringLevel: {},
            visible: false,
            monitoringLevelValue: '',
        };
    }

    render() {
        let { lang, appState } = this.props;
        let { monitoringLevels, visible, monitoringLevelValue } = this.state;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 13, offset: 1 },
        };
        let columns = [
            {
                title: lang.monitoringLevel,
                dataIndex: 'name',
                width: 300,
            },
        ];
        if (monitoringLevels) {
            monitoringLevels.forEach((level) => {
                level.key = level.id;
            });
        }

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'monitoringLevel', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.handleAddClick.bind(this)}>
                        {lang.add}
                    </Button>
                    <Button onClick={this.handleEditClick.bind(this)}>{lang.edit}</Button>
                    <Button onClick={this.handleDeleteClick.bind(this)}>{lang.delete}</Button>
                    <ModalControl
                        maskClosable={false}
                        title={lang.monitoringLevel}
                        visible={visible}
                        onOk={this.handleOk.bind(this)}
                        onCancel={this.handleCancel.bind(this)}
                    >
                        <Form horizontal style={{ marginTop: 8 }}>
                            <FormItem label={lang.monitoringLevel} {...formItemLayout}>
                                <Input value={monitoringLevelValue} type="text" onChange={this.handleInputChange.bind(this)} />
                            </FormItem>
                        </Form>
                    </ModalControl>
                </div>
                <div className="v-table">
                    <div className="v-table-width">
                        <Table
                            onRowClick={this.handleSelected.bind(this)}
                            dataSource={monitoringLevels}
                            columns={columns}
                            size="middle"
                            pagination={false}
                            bordered
                        />
                    </div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.handleListMonitoringLevels();
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleInputChange(e) {
        this.setState({
            monitoringLevelValue: e.target.value,
        });
    }

    handleListMonitoringLevels() {
        monitoringLevelApi
            .listMonitoringLevels()
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        monitoringLevels: body.monitoringLevels,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }

    handleAddClick() {
        this.setState({
            monitoringLevelValue: '',
            visible: true,
        });
    }

    handleCancel() {
        this.setState({
            visible: false,
        });
    }

    handleEditClick() {
        let { monitoringLevel } = this.state;
        if (monitoringLevel.key) {
            this.setState({
                monitoringLevelValue: monitoringLevel.name,
                visible: true,
            });
        }
    }

    handleDeleteClick() {
        const { lang } = this.props;
        const { monitoringLevel } = this.state;
        if (monitoringLevel.key) {
            confirm({
                title: lang.confirmDeleteMonitoringLevel,
                onOk: () => {
                    this.deleteMonitoringLevelRequest(monitoringLevel.id);
                },
                onCancel() {},
            });
        } else {
            message.error(lang.selectDeleteMonitoringLevel);
        }
    }

    handleSelected(data) {
        this.setState({
            monitoringLevel: data,
        });
    }

    handleOk() {
        const { monitoringLevel, monitoringLevelValue } = this.state;
        if (monitoringLevel.key) {
            let options = {
                monitoringLevelId: monitoringLevel.id,
                monitoringLevel: {
                    id: monitoringLevel.id,
                    code: monitoringLevel.code,
                    name: monitoringLevelValue,
                },
            };
            this.editMonitoringLevelRequest(options);
        } else {
            let options = {
                monitoringLevel: {
                    code: monitoringLevelValue,
                    name: monitoringLevelValue,
                },
            };
            this.createMonitoringLevelRequest(options);
        }
    }

    deleteMonitoringLevelRequest(monitoringLevelId) {
        monitoringLevelApi
            .deleteMonitoringLevel(monitoringLevelId)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    const { lang } = this.props;
                    message.success(lang.deletedSuccessfully);
                    this.setState({
                        monitoringLevel: '',
                    });
                }
            })
            .then(() => {
                this.isMountedFlag && this.handleListMonitoringLevels();
            })
            .catch((err) => {
                this.isMountedFlag && this.props.setError(err);
            });
    }

    editMonitoringLevelRequest(options) {
        monitoringLevelApi
            .editMonitoringLevel(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    const { lang } = this.props;
                    message.success(lang.editSuccessfully);
                    this.setState({
                        visible: false,
                    });
                }
            })
            .then(() => {
                this.isMountedFlag && this.handleListMonitoringLevels();
            })
            .catch((err) => {
                this.isMountedFlag && this.props.setError(err);
            });
    }

    createMonitoringLevelRequest(options) {
        monitoringLevelApi
            .addMonitoringLevel(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    const { lang } = this.props;
                    message.success(lang.addSuccessfully);
                    this.setState({
                        visible: false,
                    });
                }
            })
            .then(() => {
                this.isMountedFlag && this.handleListMonitoringLevels();
            })
            .catch((err) => {
                this.isMountedFlag && this.props.setError(err);
            });
    }
}

export default reduxUtility.connectComponent({
    component: MonitoringLevelManagementPage,
    stateProps: ['lang', 'appState'],
    actionProps: ['setError'],
});
