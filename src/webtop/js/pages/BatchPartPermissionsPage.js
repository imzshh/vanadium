/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as permissionsApi from '../apis/partsPermissionsApi';
import { Menu, Button, Table, Select, Tree, message } from 'antd';
const Option = Select.Option;
const TreeNode = Tree.TreeNode;

class BatchPartPermissionsPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedPermissionsKeys: [],
            selectedPartsKeys: [],
            selectedUsersKeys: [],
        };
    }

    render() {
        const { lang, parts, users } = this.props;
        const { selectedPermissionsKeys, selectedPartsKeys, selectedUsersKeys } = this.state;
        if (!users || !users.count()) {
            return null;
        }
        if (!parts || !parts.count()) {
            return null;
        }
        const partsTree = this.parsePartTreeNodes();

        const columns = [
            {
                title: lang.fullName,
                dataIndex: 'name',
            },
            {
                title: lang.userName,
                dataIndex: 'login',
            },
        ];
        const dataSource = [];
        users.map((user) => {
            const item = {
                key: user.get('id'),
                name: user.get('name'),
                login: user.get('account'),
            };
            dataSource.push(item);
        });

        const tableStyle = {
            height: 'calc(100vh - 169px)',
            minHeight: 200,
        };
        const rowSelection = {
            selectedRowKeys: selectedUsersKeys,
            onChange: this.handleSelectUsersChange.bind(this),
        };

        return (
            <div className="v-relative-container">
                <div className="v-batch-permission-tools">
                    <div className="v-toolbar">
                        <Button type="primary" onClick={this.handleSavePartPermissionsSet.bind(this)}>
                            {lang.save}
                        </Button>
                    </div>
                </div>
                <div className="v-batch-content-container clearfix">
                    <div className="v-batch-part-tree">
                        <div>{lang.part}</div>
                        <Tree checkable multiple defaultExpandAll onCheck={this.handlePartsTreeCheck.bind(this)} checkedKeys={selectedPartsKeys}>
                            {partsTree}
                        </Tree>
                    </div>
                    <div className="v-batch-user-table">
                        <Table
                            rowSelection={rowSelection}
                            bodyStyle={tableStyle}
                            dataSource={dataSource}
                            columns={columns}
                            size="middle"
                            scroll={{ x: false, y: true }}
                            pagination={false}
                        ></Table>
                    </div>
                    <div className="v-batch-permission-tree">
                        <div>{lang.permission}</div>
                        <Tree checkable multiple value={selectedPermissionsKeys} onCheck={this.handlePermissionsChange.bind(this)} selectedKeys={[]}>
                            <TreeNode key="View" title={lang.view} />
                            <TreeNode key="EventManagement" title={lang.eventManagement} />
                            <TreeNode key="TemplateManagement" title={lang.templateManagement} />
                            <TreeNode key="DimensionManagement" title={lang.monitoringManagement} />
                            <TreeNode key="SampleManagement" title={lang.sampleManagement} />
                            <TreeNode key="AlarmSet" title={lang.alarmSetting} />
                            <TreeNode key="PermissionSet" title={lang.permissionSet} />
                        </Tree>
                    </div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { parts, listPartsRequest, users, userListDataRequest } = this.props;
        if (!parts || !parts.count()) {
            listPartsRequest();
        }
        if (!users.count()) {
            userListDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSelectUsersChange(keys) {
        this.setState({
            selectedUsersKeys: keys,
        });
    }

    handlePartsTreeCheck(keys) {
        this.setState({
            selectedPartsKeys: keys,
        });
    }

    handlePermissionsChange(keys) {
        if (keys && keys.length && keys.indexOf('View') == -1) {
            keys.push('View');
        }
        this.setState({
            selectedPermissionsKeys: keys,
        });
    }

    parsePartTreeNodes() {
        const { parts, projects, plants } = this.props;
        const partsInProjects = {};
        parts &&
            parts.forEach((part) => {
                const projectId = part.get('projectId');
                const partsInProject = partsInProjects[projectId] || [];
                const partKey = 'part_' + part.get('id');
                partsInProject.push(<TreeNode key={partKey} title={part.get('name')}></TreeNode>);
                partsInProjects[projectId] = partsInProject;
            });

        const projectsInPlants = {};
        projects &&
            projects.forEach((project) => {
                const plantId = project.get('plantId');
                const projectId = project.get('id');
                const projectsInPlant = projectsInPlants[plantId] || [];
                const projectKey = 'project_' + projectId;
                const partsInProject = partsInProjects[projectId] || [];
                projectsInPlant.push(
                    <TreeNode key={projectKey} title={project.get('name')}>
                        {partsInProject}
                    </TreeNode>,
                );
                projectsInPlants[plantId] = projectsInPlant;
            });

        const partTreeNodes = [];
        plants &&
            plants.forEach((plant) => {
                const plantId = plant.get('id');
                const plantKey = 'plant_' + plantId;
                partTreeNodes.push(
                    <TreeNode key={plantKey} title={plant.get('name')}>
                        {projectsInPlants[plantId] || []}
                    </TreeNode>,
                );
            });

        return partTreeNodes;
    }

    handleSavePartPermissionsSet() {
        const { lang, setError } = this.props;
        const { selectedPermissionsKeys, selectedPartsKeys, selectedUsersKeys } = this.state;
        if (!selectedPartsKeys.length || !selectedUsersKeys.length || !selectedPermissionsKeys.length) {
            return;
        }
        const permissions = [],
            partKeys = [];
        selectedPartsKeys.forEach((partKey) => {
            const key = partKey.split('_');
            if (key[0] == 'part') {
                partKeys.push(key[1]);
            }
        });
        partKeys.forEach((partId) => {
            selectedUsersKeys.forEach((userId) => {
                selectedPermissionsKeys &&
                    selectedPermissionsKeys.forEach((permission) => {
                        const permissionObj = {
                            assigneeId: parseInt(userId, 10),
                            assigneeType: 'user',
                            functionCode: permission,
                            permission: 1,
                            resourceId: parseInt(partId, 10),
                            resourceType: 'model',
                        };
                        permissions.push(permissionObj);
                    });
            });
        });
        const options = {
            permissions: permissions,
        };
        permissionsApi
            .addPartPermissions(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    message.success(lang.addSuccessfully);
                }
            })
            .catch((err) => {
                setError(err);
            });
    }
}

export default reduxUtility.connectComponent({
    component: BatchPartPermissionsPage,
    stateProps: ['lang', 'parts', 'plants', 'projects', 'users'],
    actionProps: ['setError', 'listPartsRequest', 'userListDataRequest'],
});
