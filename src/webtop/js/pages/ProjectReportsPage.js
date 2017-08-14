import React, {Component} from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';

import FontAwesome from "FontAwesome";
import LoadingControl from "LoadingControl";
import MenuTreeEditBox from "../components/MenuTreeEditBox";
import { Menu, Tooltip, message, Modal, Input, Table, Button } from "antd";
const confirm = Modal.confirm;

import * as projectApi from "../apis/projectApi";
import * as reportGroupsApi from "../apis/reportGroupsApi";

class ReportsInGroupModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedKeys: []
        }
    }

    render(){
        const { options, title, visible, lang } = this.props;
        const { selectedKeys } = this.state;

        const columns = [{
            title: lang.report,
            dataIndex: 'name'
        }];

        const rowSelection = {
            type: 'radio',
            selectedRowKeys: selectedKeys,
            onChange: this.handleSelectReports.bind(this)
        };

        return (
            <Modal visible={visible} title={lang.selectReport} onOk={this.handleSureSelectReport.bind(this)}
                    onCancel={this.handleCancelModal.bind(this)}>
                <Table rowSelection={rowSelection} columns={columns} dataSource={options} size="small" bodyStyle={{height: 350}}/>
            </Modal>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        return this.props.options != nextProps.options ||
            this.props.visible != nextProps.visible ||
            this.props.lang != nextProps.lang ||
            this.state.selectedKeys != nextState.selectedKeys;
    }

    handleSelectReports(selectedRowKeys, selectedRows){
        this.setState({
            selectedKeys: selectedRowKeys
        });
    }

    handleSureSelectReport(){
        const { onSure } = this.props;
        const { selectedKeys } = this.state;
        onSure && onSure(selectedKeys);
    }

    handleCancelModal(){
        const { onCancel } = this.props;
        onCancel && onCancel();
    }
}

class ProjectReportsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false,
            reportCatalog: null,
            groupModalVisible: false,
            groupModalStatus: 'add',
            groupName: '',
            groupId: '',
            reportModalVisible: false
        }
    }

    render() {
        const { lang } = this.props;
        const { projectId } = this.props.params;
        const { isLoading, reportCatalog, groupId, groupName, groupModalVisible, reportModalVisible } = this.state;
        const { groups, reports } = reportCatalog || {};

        const groupMenu = [];
        let reportsInGroup = null;
        groups && groups.forEach(group => {
            if(group.id == groupId){
                reportsInGroup = group.subItems;
            }
            groupMenu.push({
                id: group.id,
                name: group.name
            });
        });
        
        const reportDataSoure = [];
        const reportsJson = {};
        reports && reports.forEach(report => {
            const lastArchivedAt = report.lastArchivedAt && DateTime.parse(report.lastArchivedAt).toString();
            reportsJson["report_"+report.id] = {
                id: report.id,
                lastArchiveId: report.lastArchiveId,
                name: report.name,
                lastArchivedAt: lastArchivedAt
            };
            reportDataSoure.push({
                key: report.id,
                name: report.name
            });
        });

        return (
            <div className="v-normal-page-container">
                <div className="v-project-reportCatalog-nav">
                    <MenuTreeEditBox reports={groupMenu} reportId={groupId} title={lang.group} loading={isLoading}
                                                     onAdd={this.handleAddGroup.bind(this)}
                                                     onEdit={this.handleUpdateGroup.bind(this)}
                                                     onDelete={this.handleDeleteGroup.bind(this)}
                                                     onSelect={this.handleGroupIdChange.bind(this)}/>
                    <Modal visible={groupModalVisible} title={lang.name} onOk={this.handleSureGroupSetting.bind(this)} 
                            onCancel={this.handleCancelGroupModal.bind(this)}>
                        <div className="v-report-group-container">
                            {lang.name} ：<Input value={groupName} style={{width: 'auto'}} 
                                                onChange={this.handleGroupNameChange.bind(this)}/>
                        </div>
                    </Modal>
                </div>
                <div className="v-project-reportCatalog-content v-reportCatalog-container">
                    <Button type="primary" disabled={!groupId} onClick={this.handleShowReportModal.bind(this)}>{lang.add}</Button>
                    <ReportsInGroupModal options={reportDataSoure} visible={reportModalVisible} lang={lang}
                                        onSure={this.handleSureSelectedReport.bind(this)} 
                                        onCancel={this.handleCancelReportModal.bind(this)}/>
                    <div className="v-report-template-menu">
                        {
                           reportsInGroup && reportsInGroup.map(report => {
                                const { id, name, lastArchiveId, lastArchivedAt } = reportsJson["report_"+report.id] || {};
                                const editReportUrl = `/widgets/reports/${id}/edit`;
                                console.log(editReportUrl);
                                return (
                                    <div className="v-report-template-item" key={id}>
                                        <div className="v-template-btn-menu">
                                            <div className="v-template-btn-menu-item">
                                                <Tooltip placement="top" title={lang.remove}>
                                                    <span onClick={() => this.handleDeleteReport(id,name)}>
                                                        <FontAwesome type="trash-o" />
                                                    </span>
                                                </Tooltip>
                                            </div>
                                        </div>
                                        <Link to={editReportUrl} target="_blank" className="v-template-menu-link">{name}</Link>
                                    </div>
                                );
                            })
                        }
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedPage = true;
        this.getReportCatalogData();
    }

    componentDidUpdate(nextProps,nextState){
        if(this.props.params.projectId != nextProps.params.projectId){
            this.getReportCatalogData();
        }
    }

    componentWillUnmount(){
        this.isMountedPage = false;
    }

    handleShowReportModal(){
        const { groupId } = this.state;
        if(!groupId){
            const { lang } = this.props;
            message.error(lang.noSelectGroup);
            return;
        }
        this.setState({
            reportModalVisible: true
        });
    }

    handleSureSelectedReport(reportId){
        const { projectId } = this.props.params;
        const { groupId } = this.state;
        if(!reportId){
            this.setState({
                reportModalVisible: false
            });
            return;
        }
        if(!groupId){
            const { lang } = this.props;
            message.error(lang.noSelectGroup);
            return;
        }
        const options = {
            projectId: projectId,
            groupId: groupId,
            reportId: reportId
        };
        this.createReportInGroupRequest(options);
    }

    handleCancelReportModal(){
        this.setState({
            reportModalVisible: false
        });
    }

    handleGroupNameChange(e){
        this.setState({
            groupName: e.target.value
        });
    }

    handleSureGroupSetting(){
        const { projectId } = this.props.params;
        const { groupModalStatus, groupName, groupId } = this.state;
        if(!groupName){
            const { lang } = this.props;
            message.error(lang.nameNotNull);
            return;
        }
        const options = {
            projectId: projectId,
            group: {
                code: groupName,
                name: groupName
            }
        };
        if(groupModalStatus == "add"){
            this.createReportGroupRequest(options);
        }else if(groupModalStatus == "update"){
            options.groupId = groupId;
            this.updateReportGroupRequest(options);
        }
    }

    handleCancelGroupModal(){
        this.setState({
            groupModalVisible: false
        });
    }

    handleAddGroup(){
        this.setState({
            groupModalStatus: 'add',
            groupModalVisible: true,
            groupName: ''
        });
    }

    handleUpdateGroup(){
        const { groupId } = this.state;
        if(!groupId){
            const { lang } = this.props;
            message.error(lang.noSelectGroup);
            return;
        }
        const { groups } = this.state.reportCatalog || {};
        const currentGroup = groups && groups.find(group => group.id == groupId);
        this.setState({
            groupModalStatus: 'update',
            groupModalVisible: true,
            groupName: currentGroup && currentGroup.name
        });
    }

    handleDeleteGroup(){
        const { lang } = this.props;
        const { projectId } = this.props.params;
        const { groupId, groupName } = this.state;
        if(projectId){
            return;
        }
        if(!groupId){
            message.error(lang.noSelectGroup);
            return;
        }
        confirm({
            title: lang.confirmDeleteItem.replace("${name}",groupName),
            onOk: () => {
                const options = {
                    projectId: projectId,
                    groupId: groupId
                };
                this.deleteReportGroupRequest(options);
            },
            onCancel: () => {}
        });
    }

    handleGroupIdChange(item){
        const { groups } = this.state.reportCatalog || {};
        const currentGroup = groups && groups.find(group => group.id == item.key);
        this.setState({
            groupId: item.key,
            groupName: currentGroup && currentGroup.name
        });
    }

    handleDeleteReport(reportId,reportName){
        const { lang } = this.props;
        confirm({
            title: lang.confirmDeleteItem.replace("${name}",reportName),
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
            onCancel: () => {}
        });
    }

    getReportCatalogData(){
        const { projectId } = this.props.params;
        const { isLoading } = this.state;
        if(!projectId || isLoading){
            return;
        }
        this.setState({
            isLoading: true
        },() => {
            this.reportCatalogDataRequest(projectId);
        });
    }

    createReportGroupRequest(options){
        reportGroupsApi.createReportGroup(options).then(({response,body}) => {
            if(this.isMountedPage){
                this.setState({
                    groupModalVisible: false,
                });
                const { lang } = this.props;
                message.success(lang.addSuccessfully);
            }
        }).then(() => {
            this.getReportCatalogData();
        }).catch(err => {
            if(this.isMountedPage){
                this.setState({
                    isLoading: false,
                });
                this.props.setError(err);
            }
        });
    }

    updateReportGroupRequest(options){
        reportGroupsApi.updateReportGroup(options).then(({response,body}) => {
            if(this.isMountedPage){
                this.setState({
                    groupModalVisible: false,
                });
                const { lang } = this.props;
                message.success(lang.editSuccessfully);
            }
        }).then(() => {
            this.getReportCatalogData();
        }).catch(err => {
            if(this.isMountedPage){
                this.setState({
                    isLoading: false
                });
                this.props.setError(err);
            }
        });
    }

    deleteReportGroupRequest(options){
        reportGroupsApi.deleteReportGroup(options).then(({response,body}) => {
            if(this.isMountedPage){
                const { lang } = this.props;
                message.success(lang.deletedSuccessfully);
            }
        }).then(() => {
            this.getReportCatalogData();
        }).catch(err => {
            if(this.isMountedPage){
                this.setState({
                    isLoading: false
                });
                this.props.setError(err);
            }
        });
    }

    createReportInGroupRequest(options){
        reportGroupsApi.createReportInGroup(options).then(({response,body}) => {
            if(this.isMountedPage){
                console.log(2222);
                this.setState({
                    reportModalVisible: false,
                });
                const { lang } = this.props;
                message.success(lang.addSuccessfully);
            }
        }).then(() => {
            this.getReportCatalogData();
        }).catch(err => {
            if(this.isMountedPage){
                this.setState({
                    reportModalVisible: false,
                    isLoading: false
                });
                this.props.setError(err);
            }
        });
    }

    deleteReportInGroupRequest(options){
        reportGroupsApi.deleteReportInGroup(options).then(({response,body}) => {
            if(this.isMountedPage){
                const { lang } = this.props;
                message.success(lang.deletedSuccessfully);
            }
        }).then(() => {
            this.getReportCatalogData();
        }).catch(err => {
            if(this.isMountedPage){
                this.setState({
                    isLoading: false
                });
                this.props.setError(err);
            }
        });
    }

    reportCatalogDataRequest(projectId){
        projectApi.listReportCatalog(projectId).then(({response,body}) => {
            if(this.isMountedPage){
                this.setState({
                    isLoading: false,
                    reportCatalog: body
                });
            }
        }).catch(err => {
            if(this.isMountedPage){
                this.setState({
                    isLoading: false,
                });
                this.props.setError(err);
            }
        });
    }
}

ProjectReportsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ProjectReportsPage,
    stateProps: [
        'lang',
        'projects',
        'plants',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});