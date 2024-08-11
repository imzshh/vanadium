/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import { Button, message, Modal, Table } from 'antd';
import * as activityApi from '../apis/activityApi';
import ActivityManagementModal from '../components/ActivityManagementModal';
import ComparisonOfActivityModal from '../components/ComparisonOfActivityModal';
import LoadingControl from 'LoadingControl';

const confirm = Modal.confirm;

class ActivityManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            comparisonVisible: false,
            activities: [],
            activity: null,
            activityFormVisible: false,
            isLoadingFlag: false,
        };
    }

    render() {
        const { lang, appState, parts, plants } = this.props;
        const { activities, activity, activityFormVisible, comparisonVisible, isLoadingFlag } = this.state;
        if (isLoadingFlag) {
            return (
                <div className="v-normal-container">
                    <LoadingControl isLoading={isLoadingFlag} />
                </div>
            );
        }
        const { partId, regionId } = this.props.params;
        const part = partId && parts.getById(partId);
        const hasEventManagementPermission = part && webtopUtility.hasPermissionOfEventManagement(appState, plants, part);

        let activitiesTableData = [];
        activities.forEach((activity) => {
            const { detail, occurredAt, id, targets, title } = activity || {};
            const { content, nextCycleCode } = detail || {};
            activitiesTableData.push({
                id: id,
                key: id,
                occurredAt: occurredAt ? DateTime.parse(occurredAt).toString() : '',
                content: content,
                nextCycleCode: nextCycleCode,
                title: title,
                targets: targets,
            });
        });

        const columns = [
            {
                title: lang.time,
                dataIndex: 'occurredAt',
                width: 200,
            },
            {
                title: lang.title,
                dataIndex: 'title',
                width: 200,
            },
            {
                title: lang.content,
                dataIndex: 'content',
                width: 300,
            },
            {
                title: lang.nextSampleCode,
                dataIndex: 'nextCycleCode',
                width: 200,
            },
        ];

        const tableHeight = {
            height: 'calc(100vh - 240px)',
            minHeight: 300,
        };
        let tableParams = {
            columns: columns,
            dataSource: [],
        };
        if (activitiesTableData && activitiesTableData.length) {
            tableParams = {
                columns: columns,
                dataSource: activitiesTableData,
                bodyStyle: tableHeight,
                scroll: { x: true, y: tableHeight.height },
            };
        }

        return (
            <div className="v-normal-container">
                <div className="v-toolbar v-btn-list-padding">
                    <Button type="primary" onClick={this.handleAddClick.bind(this)} disabled={!hasEventManagementPermission}>
                        {lang.add}
                    </Button>
                    <Button onClick={this.handleEditClick.bind(this)} disabled={!hasEventManagementPermission}>
                        {lang.edit}
                    </Button>
                    <Button onClick={this.handleDeleteClick.bind(this)} disabled={!hasEventManagementPermission}>
                        {lang.delete}
                    </Button>
                    <Button onClick={this.handleContrastClick.bind(this)}>{lang.contrast}</Button>

                    <ComparisonOfActivityModal
                        partId={partId}
                        regionId={regionId}
                        activity={activity}
                        visible={comparisonVisible}
                        onCancel={this.handleIsShowComparisonOfActivityModal.bind(this)}
                    />

                    <ActivityManagementModal
                        activity={activity}
                        visible={activityFormVisible}
                        partId={partId}
                        onCancel={this.handleCancelActivityFormModal.bind(this)}
                        onSure={this.handleListActivities.bind(this)}
                    />
                </div>
                <div style={{ marginLeft: '8px' }}>
                    <Table
                        size="middle"
                        pagination={false}
                        rowClassName={this.settingRowStyle.bind(this)}
                        {...tableParams}
                        onRowClick={this.handleSelected.bind(this)}
                        bordered
                    />
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { partId } = this.props.params;
        this.handleListActivities();
        reduxUtility.getModelDetailsByModelId(partId, this.props);
    }

    componentDidUpdate(nextProps, nextState) {
        const { partId } = this.props.params;
        const nextPartId = nextProps.params.partId;
        if (partId != nextPartId) {
            reduxUtility.getModelDetailsByModelId(partId, this.props);
            this.handleListActivities();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    settingRowStyle(value) {
        const { activity } = this.state;
        let className = '';
        if (activity && activity.key == value.key) {
            className = 'v-table-tr';
        }
        return className;
    }

    handleContrastClick() {
        const { activity } = this.state;
        if (!activity || !activity.key) {
            return;
        }
        this.setState({
            comparisonVisible: true,
        });
    }

    handleIsShowComparisonOfActivityModal() {
        this.setState({
            comparisonVisible: false,
        });
    }

    handleCancelActivityFormModal() {
        this.setState({
            activityFormVisible: false,
        });
    }

    handleAddClick() {
        this.setState({
            activityFormVisible: true,
            activity: null,
        });
    }

    handleEditClick() {
        const { activity } = this.state;
        if (activity && activity.key) {
            this.setState({
                activityFormVisible: true,
            });
        }
    }

    handleDeleteClick() {
        let { lang, setError } = this.props;
        let { activity } = this.state;
        if (activity && activity.key) {
            confirm({
                title: lang.confirmDeleteActivity,
                onOk: () => {
                    activityApi
                        .deleteActivity(activity.key)
                        .then(({ response, body }) => {
                            if (this.isMountedFlag) {
                                message.success(lang.deletedSuccessfully);
                                this.setState({
                                    activity: null,
                                });
                            }
                        })
                        .then(() => {
                            this.handleListActivities();
                        })
                        .catch((err) => {
                            setError(err);
                        });
                },
                onCancel() {},
            });
        }
    }

    handleSelected(data) {
        const { activity } = this.state;
        let selectedKeys = data;
        if (activity && activity.key == data.key) {
            selectedKeys = {};
        }
        this.setState({
            activity: selectedKeys,
        });
    }

    handleListActivities() {
        const { partId } = this.props.params;
        const { isLoadingFlag } = this.state;
        if (isLoadingFlag || !partId) {
            return;
        }
        this.setState(
            {
                isLoadingFlag: true,
            },
            () => {
                activityApi
                    .listActivities(partId)
                    .then(({ response, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                activities: body.activities,
                                isLoadingFlag: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoadingFlag: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }
}

ActivityManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ActivityManagementPage,
    stateProps: ['lang', 'appState', 'parts', 'plants'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
