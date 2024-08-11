import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import moment from 'moment';
import { Row, Col, Select, Input, Modal, Button, Table, Popover } from 'antd';
import * as outputApi from '../apis/outputApi';

class OutputLogModal extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            logs: [],
            visible: false,
            taskId: -1,
        };
    }

    handleOk() {
        this.setState({
            visible: false,
        });
    }

    handleCancel() {
        this.setState({
            visible: false,
        });
    }

    componentWillReceiveProps(newProps) {
        if (newProps.visible)
            outputApi.ListLogs(newProps.taskId).then((data) => {
                this.setState({ logs: data.body.logs });
            });
        this.setState({
            visible: newProps.visible,
            taskId: newProps.taskId,
        });
    }

    render() {
        const { lang } = this.props;
        const columns = [
            {
                title: `request`,
                dataIndex: 'request',
                key: 'request',
                render: (text, record, index) => {
                    if (text == undefined) return '';
                    else if (text.length > 20) {
                        return (
                            <Popover content={`${text.substr(0, 300)}...`} trigger="hover" placement="topRight">
                                `${text.substr(0, 20)}...`
                            </Popover>
                        );
                    } else {
                        return text;
                    }
                },
            },
            {
                title: `response`,
                dataIndex: 'response',
                key: 'response',
                render: (text, record, index) => {
                    if (text == undefined) return '';
                    else if (text.length > 20) {
                        return (
                            <Popover content={`${text.substr(0, 300)}...`} trigger="hover" placement="topRight">
                                `${text.substr(0, 20)}...`
                            </Popover>
                        );
                    } else {
                        return text;
                    }
                },
            },
            {
                title: `requestTime`,
                dataIndex: 'requestTime',
                key: 'requestTime',
                render: (text, record, index) => {
                    return moment(text).format('YYYY-MM-DD HH:mm:ss');
                },
            },
            {
                title: `responseTime`,
                dataIndex: 'responseTime',
                key: 'responseTime',
                render: (text, record, index) => {
                    return moment(text).format('YYYY-MM-DD HH:mm:ss');
                },
            },
            {
                title: `${lang.state}`,
                dataIndex: 'state',
                key: 'state',
                render: (text, record, index) => {
                    switch (text) {
                        case 0:
                            return lang.success;
                        case 1:
                            return lang.failed;
                    }
                },
            },
        ];

        return (
            <div>
                <Modal
                    visible={this.state.visible}
                    onOk={this.handleOk.bind(this)}
                    onCancel={this.handleCancel.bind(this)}
                    footer={null}
                    width={800}
                    zIndex={0}
                >
                    <Table dataSource={this.state.logs} columns={columns} />
                </Modal>
            </div>
        );
    }
}

export default reduxUtility.connectComponent({
    component: OutputLogModal,
    stateProps: ['lang', 'appState'],
    actionProps: [],
});
