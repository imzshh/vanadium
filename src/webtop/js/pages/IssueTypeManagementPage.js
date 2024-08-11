/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Button, Form, Input, Table, message, Modal } from 'antd';
import { lists, addListItem, editListItem, deleteListItem } from '../apis/listApi';

import ModalControl from '../components/ModalControl';
const confirm = Modal.confirm;
const FormItem = Form.Item;

class IssueTypeManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            listItem: {},
            visible: false,
            listItemValue: '',
            isLoading: true,
            modelTitle: null,
        };
    }

    render() {
        let { lang, appState } = this.props;
        let { visible, listItemValue, modelTitle } = this.state;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 13, offset: 1 },
        };
        let columns = [
            {
                title: lang.issueType,
                dataIndex: 'name',
                width: 300,
            },
        ];
        const { issueTypes } = this.getIssueTypes();
        issueTypes.forEach((level) => {
            level.key = level.id;
        });

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'issueType', 'manage');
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
                        title={modelTitle}
                        visible={visible}
                        onOk={this.handleOk.bind(this)}
                        onCancel={this.handleCancel.bind(this)}
                    >
                        <div className="v-modal-body-padding">
                            <Form horizontal>
                                <FormItem label={lang.name} {...formItemLayout}>
                                    <Input value={listItemValue} type="text" onChange={this.handleInputChange.bind(this)} />
                                </FormItem>
                            </Form>
                        </div>
                    </ModalControl>
                </div>
                <div className="v-table">
                    <div className="v-table-width">
                        <Table
                            onRowClick={this.handleSelected.bind(this)}
                            rowClassName={this.settingRowStyle.bind(this)}
                            dataSource={issueTypes}
                            loading={!issueTypes}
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
        this.getIssueTypesRequest();
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleInputChange(e) {
        this.setState({
            listItemValue: e.target.value,
        });
    }

    handleAddClick() {
        let { lang } = this.props;
        this.setState({
            listItemValue: '',
            listItem: [],
            visible: true,
            modelTitle: lang.add + lang.issueType,
        });
    }

    handleEditClick() {
        let { lang } = this.props;
        let { listItem } = this.state;
        if (listItem.key) {
            this.setState({
                listItemValue: listItem.name,
                visible: true,
                modelTitle: lang.edit + lang.issueType,
            });
        }
    }

    handleDeleteClick() {
        let { lang, listIssueTypesOrReasonsRequest } = this.props;
        let { listItem } = this.state;
        if (listItem.key) {
            confirm({
                title: lang.confirmDeleteIssueType,
                onOk: () => {
                    deleteListItem(listItem.key)
                        .then(({ response, body }) => {
                            if (this.isMountedFlag) {
                                message.success(lang.deletedSuccessfully);
                                this.setState({
                                    listItem: '',
                                });
                            }
                        })
                        .then(() => {
                            listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
                        })
                        .catch((err) => {
                            this.props.setError(err);
                        });
                },
                onCancel() {},
            });
        }
    }

    settingRowStyle(value) {
        const { listItem } = this.state;
        let className = '';
        if (listItem.id == value.key) {
            className = 'v-table-tr';
        }
        return className;
    }

    handleSelected(data) {
        this.setState({
            listItem: data,
        });
    }

    handleOk() {
        let { lang, listIssueTypesOrReasonsRequest } = this.props;
        let { listItem, listItemValue } = this.state;
        let options = {};
        const listCode = 'issueTypes';
        if (listItem.key) {
            options = {
                listItem: {
                    id: listItem.id,
                    listCode: listCode,
                    code: listItemValue,
                    name: listItemValue,
                },
            };
            editListItem(options, listItem.id)
                .then(({ response, body }) => {
                    if (this.isMountedFlag) {
                        message.success(lang.editSuccessfully);
                        this.setState({
                            visible: false,
                        });
                    }
                })
                .then(() => {
                    listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
                })
                .catch((err) => {
                    this.props.setError(err);
                });
        } else {
            options = {
                listItem: {
                    listCode: listCode,
                    code: listItemValue,
                    name: listItemValue,
                },
            };
            addListItem(options)
                .then(({ response, body }) => {
                    if (this.isMountedFlag) {
                        message.success(lang.addSuccessfully);
                        this.setState({
                            visible: false,
                        });
                    }
                })
                .then(() => {
                    listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
                })
                .catch((err) => {
                    this.props.setError(err);
                });
        }
    }

    handleCancel() {
        this.setState({
            visible: false,
        });
    }

    getIssueTypesRequest() {
        const { issueTypesOrReasons, listIssueTypesOrReasonsRequest } = this.props;
        if (!issueTypesOrReasons || !issueTypesOrReasons.length) {
            listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
        }
    }

    getIssueTypes() {
        const { issueTypesOrReasons } = this.props;
        let issueTypes = [];
        if (issueTypesOrReasons && issueTypesOrReasons.length) {
            issueTypesOrReasons.forEach((item) => {
                if (item.code == 'issueTypes') {
                    issueTypes = item.items;
                }
            });
        }
        return { issueTypes };
    }
}

export default reduxUtility.connectComponent({
    component: IssueTypeManagementPage,
    stateProps: ['lang', 'appState', 'issueTypesOrReasons'],
    actionProps: ['setError', 'listIssueTypesOrReasonsRequest'],
});
