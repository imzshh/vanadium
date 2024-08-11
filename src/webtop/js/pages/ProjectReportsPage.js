import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from '../components/ModalControl';
import FontAwesome from 'FontAwesome';
import LoadingControl from 'LoadingControl';
import MenuTreeEditBox from '../components/MenuTreeEditBox';
import ReportsInGroupModal from '../components/ReportsInGroupModal';
import { Menu, Tooltip, message, Form, Modal, Input, InputNumber, Table, Button } from 'antd';
const confirm = Modal.confirm;

import * as projectApi from '../apis/projectApi';
import * as reportGroupsApi from '../apis/reportGroupsApi';

class ProjectReportsPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
            reportCatalog: null,
            groupModalVisible: false,
            groupModalStatus: 'add',
            groupName: '',
            groupOrder: null,
            groupId: '',
            reportModalVisible: false,
        };
    }

    render() {
        const { lang, parts } = this.props;
        const { projectId } = this.props.params;
        const { isLoading, reportCatalog, groupId, groupName, groupOrder, groupModalVisible, reportModalVisible } = this.state;
        const { groups, reports } = reportCatalog || {};

        const groupMenu = [];
        let groupSubItems = null;
        groups &&
            groups.forEach((group) => {
                if (group.id == groupId) {
                    groupSubItems = group.subItems;
                }
                groupMenu.push({
                    id: group.id,
                    name: group.name,
                });
            });

        const reportsJson = {};
        reports &&
            reports.forEach((report) => {
                const lastArchivedAt = report.lastArchivedAt && DateTime.parse(report.lastArchivedAt).toString();
                reportsJson['report_' + report.id] = {
                    id: report.id,
                    lastArchiveId: report.lastArchiveId,
                    name: report.name,
                    lastArchivedAt: lastArchivedAt,
                };
            });

        const formItemLayout = {
            labelCol: {
                span: 6,
            },
            wrapperCol: {
                span: 14,
            },
        };

        return (
            <div className="v-normal-container">
                <div className="v-project-reportCatalog-nav">
                    <MenuTreeEditBox
                        reports={groupMenu}
                        reportId={groupId}
                        title={lang.group}
                        loading={isLoading}
                        onAdd={this.handleAddGroup.bind(this)}
                        onEdit={this.handleUpdateGroup.bind(this)}
                        onDelete={this.handleDeleteGroup.bind(this)}
                        onSelect={this.handleGroupIdChange.bind(this)}
                    />
                    <ModalControl
                        visible={groupModalVisible}
                        title={lang.name}
                        onOk={this.handleSureGroupSetting.bind(this)}
                        onCancel={this.handleCancelGroupModal.bind(this)}
                    >
                        <Form className="v-report-group-container">
                            <Form.Item label={lang.name} {...formItemLayout} required>
                                <Input value={groupName} onChange={this.handleGroupNameChange.bind(this)} />
                            </Form.Item>
                            <Form.Item label={lang.order} {...formItemLayout}>
                                <InputNumber value={groupOrder} onChange={this.handleGroupOrderChange.bind(this)} />
                            </Form.Item>
                        </Form>
                    </ModalControl>
                </div>
                <div className="v-project-reportCatalog-content v-reportCatalog-container">
                    <Button type="primary" disabled={!groupId} onClick={this.handleShowReportModal.bind(this)}>
                        {lang.add}
                    </Button>
                    <ReportsInGroupModal
                        visible={reportModalVisible}
                        projectId={projectId}
                        onSure={this.handleSureSelectedReport.bind(this)}
                        onCancel={this.handleCancelReportModal.bind(this)}
                    />
                    <div className="v-report-template-menu">
                        {groupSubItems &&
                            groupSubItems.map((groupSubItem) => {
                                let report = reportsJson['report_' + groupSubItem.id];
                                if (!report) {
                                    return null;
                                }
                                const { id, name, lastArchiveId, lastArchivedAt } = report;
                                const editReportUrl = `/widgets/reports/${id}`;
                                return (
                                    <div className="v-report-template-item" key={id}>
                                        <div className="v-template-btn-menu">
                                            <div className="v-template-btn-menu-item">
                                                <Tooltip placement="top" title={lang.remove}>
                                                    <span onClick={() => this.handleDeleteReport(report.id, name)}>
                                                        <FontAwesome type="trash-o" />
                                                    </span>
                                                </Tooltip>
                                            </div>
                                        </div>
                                        <Link to={editReportUrl} target="_blank" className="v-template-menu-link">
                                            {name}
                                        </Link>
                                    </div>
                                );
                            })}
                    </div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedPage = true;
        this.getReportCatalogData();
    }

    componentDidUpdate(nextProps, nextState) {
        if (this.props.params.projectId != nextProps.params.projectId) {
            this.getReportCatalogData();
        }
    }

    componentWillUnmount() {
        this.isMountedPage = false;
    }

    handleShowReportModal() {
        const { groupId } = this.state;
        if (!groupId) {
            const { lang } = this.props;
            message.error(lang.noSelectGroup);
            return;
        }
        this.setState({
            reportModalVisible: true,
        });
    }

    handleSureSelectedReport(reportId) {
        const { projectId } = this.props.params;
        const { groupId } = this.state;
        if (!reportId) {
            this.setState({
                reportModalVisible: false,
            });
            return;
        }
        if (!groupId) {
            const { lang } = this.props;
            message.error(lang.noSelectGroup);
            return;
        }
        const options = {
            projectId: projectId,
            groupId: groupId,
            reportId: reportId,
        };
        this.createReportInGroupRequest(options);
    }

    handleCancelReportModal() {
        this.setState({
            reportModalVisible: false,
        });
    }

    handleGroupOrderChange(value) {
        this.setState({
            groupOrder: value,
        });
    }

    handleGroupNameChange(e) {
        this.setState({
            groupName: e.target.value,
        });
    }

    handleSureGroupSetting() {
        const { projectId } = this.props.params;
        const { groupModalStatus, groupName, groupOrder, groupId } = this.state;
        if (!groupName) {
            const { lang } = this.props;
            message.error(lang.nameNotNull);
            return;
        }
        const options = {
            projectId: projectId,
            group: {
                code: groupName,
                name: groupName,
                order: groupOrder,
            },
        };
        if (groupModalStatus == 'add') {
            this.createReportGroupRequest(options);
        } else if (groupModalStatus == 'update') {
            options.groupId = groupId;
            this.updateReportGroupRequest(options);
        }
    }

    handleCancelGroupModal() {
        this.setState({
            groupModalVisible: false,
        });
    }

    handleAddGroup() {
        this.setState({
            groupModalStatus: 'add',
            groupModalVisible: true,
            groupName: '',
            groupOrder: null,
        });
    }

    handleUpdateGroup() {
        const { groupId } = this.state;
        if (!groupId) {
            const { lang } = this.props;
            message.error(lang.noSelectGroup);
            return;
        }
        const { groups } = this.state.reportCatalog || {};
        const currentGroup = groups && groups.find((group) => group.id == groupId);
        this.setState({
            groupModalStatus: 'update',
            groupModalVisible: true,
            groupName: currentGroup && currentGroup.name,
            groupOrder: currentGroup && currentGroup.order,
        });
    }

    handleDeleteGroup() {
        const { lang } = this.props;
        const { projectId } = this.props.params;
        const { groupId, groupName } = this.state;
        if (!projectId) {
            return;
        }
        if (!groupId) {
            message.error(lang.noSelectGroup);
            return;
        }
        confirm({
            title: lang.confirmDeleteItem.replace('${name}', groupName),
            onOk: () => {
                const options = {
                    projectId: projectId,
                    groupId: groupId,
                };
                this.deleteReportGroupRequest(options);
            },
            onCancel: () => {},
        });
    }

    handleGroupIdChange(item) {
        const { groups } = this.state.reportCatalog || {};
        const currentGroup = groups && groups.find((group) => group.id == item.key);
        this.setState({
            groupId: item.key,
            groupName: currentGroup && currentGroup.name,
            groupOrder: currentGroup && currentGroup.order,
        });
    }

    handleDeleteReport(reportId, reportName) {
        const { lang } = this.props;
        confirm({
            title: lang.confirmRemoveItem.replace('${name}', reportName),
            onOk: () => {
                const { projectId } = this.props.params;
                const { groupId } = this.state;
                const options = {
                    projectId: projectId,
                    groupId: groupId,
                    reportId: reportId,
                };
                this.deleteReportInGroupRequest(options);
            },
            onCancel: () => {},
        });
    }

    getReportCatalogData() {
        const { projectId } = this.props.params;
        const { isLoading } = this.state;
        if (!projectId || isLoading) {
            return;
        }
        this.setState(
            {
                isLoading: true,
            },
            () => {
                this.reportCatalogDataRequest(projectId);
            },
        );
    }

    createReportGroupRequest(options) {
        reportGroupsApi
            .createReportGroup(options)
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    this.setState({
                        groupModalVisible: false,
                    });
                    const { lang } = this.props;
                    message.success(lang.addSuccessfully);
                }
            })
            .then(() => {
                this.getReportCatalogData();
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    updateReportGroupRequest(options) {
        reportGroupsApi
            .updateReportGroup(options)
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    this.setState({
                        groupModalVisible: false,
                    });
                    const { lang } = this.props;
                    message.success(lang.editSuccessfully);
                }
            })
            .then(() => {
                this.getReportCatalogData();
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    deleteReportGroupRequest(options) {
        reportGroupsApi
            .deleteReportGroup(options)
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    const { lang } = this.props;
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.getReportCatalogData();
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    createReportInGroupRequest(options) {
        reportGroupsApi
            .createReportInGroup(options)
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    this.setState({
                        reportModalVisible: false,
                    });
                    const { lang } = this.props;
                    message.success(lang.addSuccessfully);
                }
            })
            .then(() => {
                this.getReportCatalogData();
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        reportModalVisible: false,
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    deleteReportInGroupRequest(options) {
        reportGroupsApi
            .deleteReportInGroup(options)
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    const { lang } = this.props;
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.getReportCatalogData();
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    reportCatalogDataRequest(projectId) {
        projectApi
            .listReportCatalog(projectId)
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    this.setState({
                        isLoading: false,
                        reportCatalog: body,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }
}

ProjectReportsPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ProjectReportsPage,
    stateProps: ['lang', 'parts', 'projects', 'plants', 'appState'],
    actionProps: ['setError'],
});
