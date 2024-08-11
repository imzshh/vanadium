import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as typeUtility from '../utilities/typeUtility';

import { Checkbox, Button, Spin } from 'antd';
const CheckboxGroup = Checkbox.Group;

import { getRolePermissionsTree, RolePermissions } from '../tree/rolePermissionsTree';

import { loadRolePermission, updateRolePermission } from '../apis/rolesApi';

class RolesPermissionManagementSection extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoadingRolePermission: false,
            isSavingRolePermission: false,
            assignments: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { assignments, isSavingRolePermission, isLoadingRolePermission } = this.state;

        const rolePermissionsTree = getRolePermissionsTree(lang);

        return (
            <Spin spinning={isLoadingRolePermission}>
                <div className="v-toolbar" style={{ padding: '0px 0px 10px 200px' }}>
                    <Button onClick={this.handleSelectAllRolePermission.bind(this)}>{lang.selectAll}</Button>
                    <Button onClick={this.handleCancelSelectedRolePermission.bind(this)}>{lang.cancel}</Button>
                </div>
                {rolePermissionsTree &&
                    rolePermissionsTree.map((item, index) => {
                        const subResourcePermissions = item.subResourcePermissions;
                        const assignment = assignments && assignments.find((assignmentItem) => assignmentItem.resourceType == item.resourceType);
                        const subAssignments = (assignment && assignment.subResourcePermissions) || [];
                        return (
                            <div style={{ marginBottom: 10 }} key={index}>
                                <div style={{ float: 'left', paddingTop: '5px' }}>{item.resourceName}</div>
                                <div style={{ paddingLeft: 100 }}>
                                    {subResourcePermissions &&
                                        subResourcePermissions.map((subItem, subIndex) => {
                                            const actions = subItem.actions || [];
                                            const subAssignment = subAssignments.find((sub) => sub.resourceType == subItem.resourceType);
                                            const subAssignmentActions = (subAssignment && subAssignment.actions) || [];

                                            return (
                                                <div style={{ padding: '5px 0' }} key={subIndex}>
                                                    <span style={{ float: 'left' }}>{subItem.resourceName}</span>
                                                    <div style={{ marginLeft: 100 }}>
                                                        <CheckboxGroup
                                                            options={actions}
                                                            value={subAssignmentActions}
                                                            onChange={(value) => this.handlePermissionChange(value, item.resourceType, subItem.resourceType)}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                </div>
                            </div>
                        );
                    })}
                <div style={{ padding: '5px 0' }}>
                    <Button
                        type="primary"
                        style={{ marginLeft: 200 }}
                        disabled={isSavingRolePermission}
                        loading={isSavingRolePermission}
                        onClick={this.handleSaveRolePermission.bind(this)}
                    >
                        {lang.save}
                    </Button>
                </div>
            </Spin>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getRolePermission();
    }

    componentDidUpdate(nextProps) {
        if (nextProps.roleId != this.props.roleId) {
            this.getRolePermission();
        }
    }

    componentWillunmount() {
        this.isMountedFlag = false;
    }

    handleSelectAllRolePermission() {
        this.setState({
            assignments: RolePermissions,
        });
    }

    handleCancelSelectedRolePermission() {
        this.setState({
            assignments: [],
        });
    }

    handleSaveRolePermission() {
        this.updateRolePermission();
    }

    handlePermissionChange(value, resourceType, subResourceType) {
        const { assignments } = this.state;
        const assignmentIndex = assignments && assignments.findIndex((item) => item.resourceType == resourceType);
        const newAssignments = objectUtility.deepCloneArray(assignments);

        if (typeUtility.isNumber(assignmentIndex) && assignmentIndex != -1) {
            const subResourcePermissions = assignments[assignmentIndex].subResourcePermissions || [];
            const newSubResourcePermissions = objectUtility.deepCloneArray(subResourcePermissions);
            const subResourcePermissionIndex = subResourcePermissions.findIndex((subItem) => subItem.resourceType == subResourceType);

            if (typeUtility.isNumber(subResourcePermissionIndex) && subResourcePermissionIndex != -1) {
                newSubResourcePermissions.splice(subResourcePermissionIndex, 1, {
                    resourceType: subResourceType,
                    actions: value,
                });
            } else {
                newSubResourcePermissions.push({
                    resourceType: subResourceType,
                    actions: value,
                });
            }
            newAssignments.splice(assignmentIndex, 1, {
                resourceType: resourceType,
                resourceId: assignments[assignmentIndex].resourceId,
                subResourcePermissions: newSubResourcePermissions,
            });
        } else {
            newAssignments.push({
                resourceType: resourceType,
                resourceId: 0,
                subResourcePermissions: [
                    {
                        resourceType: subResourceType,
                        actions: value,
                    },
                ],
            });
        }
        this.setState({
            assignments: newAssignments,
        });
    }

    getRolePermission() {
        const { roleId, setError } = this.props;
        if (!roleId) {
            return;
        }
        this.setState(
            {
                isLoadingRolePermission: true,
            },
            () => {
                loadRolePermission(roleId)
                    .then(({ response, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoadingRolePermission: false,
                                assignments: body.assignments,
                            });
                        }
                    })
                    .catch((err) => {
                        setError(err);
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoadingRolePermission: false,
                            });
                        }
                    });
            },
        );
    }

    updateRolePermission() {
        const { roleId, setError } = this.props;
        const { assignments } = this.state;
        if (!roleId || !assignments) {
            return;
        }
        this.setState(
            {
                isSavingRolePermission: true,
            },
            () => {
                const options = { roleId, assignments };
                updateRolePermission(options)
                    .then(({ response, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isSavingRolePermission: false,
                            });
                        }
                    })
                    .catch((err) => {
                        setError(err);
                        if (this.isMountedFlag) {
                            this.setState({
                                isSavingRolePermission: false,
                            });
                        }
                    });
            },
        );
    }
}

export default reduxUtility.connectComponent({
    component: RolesPermissionManagementSection,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
