/**
 * Created by jianglei on 2019/7/2.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Table, Button, Switch } from 'antd';
//import * as outputActiion from "../actions/outputActions";
import * as outputApi from '../apis/outputApi';
import NewOutputTargetModal from '../components/NewOutputTargetModal';
import ModifyOutputTargetModal from '../components/ModifyOutputTargetModal';
import RemoveOutputTargetModal from '../components/RemoveOutputTargetModal';

class OutputTargetManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            data: [],
            modalRandom: 0,
            newModalVisible: false,
            removeModalVisible: false,
            modifyModalVisible: false,
            targetId: -1,
        };
    }

    componentWillMount() {
        this.handleListTargets();
    }

    render() {
        const { lang, appState } = this.props;
        const columns = [
            {
                title: `${lang.plant}`,
                dataIndex: 'plantName',
                key: 'plantName',
            },
            {
                title: `${lang.outputWay}`,
                dataIndex: 'targetType',
                key: 'targetType',
            },
            {
                title: `${lang.outputTime}`,
                dataIndex: 'scheduleTime',
                key: 'scheduleTime',
            },
            {
                title: `${lang.targetServerAddress}`,
                dataIndex: 'targetConfig',
                key: 'targetConfig',
                render: (text, record, index) => {
                    if (record['targetType'] == 'api') {
                        var config = JSON.parse(text);
                        return config.ApiEndpoint;
                    } else if (record['targetType'] == 'oracle') {
                        var config = JSON.parse(text);
                        return config.DbAddress;
                    } else if (record['targetType'] == 'sqlserver') {
                        var config = JSON.parse(text);
                        return config.UserName;
                    }
                },
            },
            {
                title: `${lang.targetKey}`,
                dataIndex: 'targetConfig',
                key: 'targetKey',
                render: (text, record, index) => {
                    if (record['targetType'] == 'api') {
                        var config = JSON.parse(text);
                        return config.ApiKey;
                    } else if (record['targetType'] == 'oracle') {
                        var config = JSON.parse(text);
                        return config.DbAddress;
                    } else if (record['targetType'] == 'sqlserver') {
                        var config = JSON.parse(text);
                        return config.UserName;
                    }
                },
            },
            {
                title: `${lang.enOrdisabled}`,
                dataIndex: 'enabled',
                key: 'enabled',
                render: (text, record, index) => {
                    if (text) {
                        return <Switch defaultChecked onChange={this.handleOnChange.bind(record['id'])} />; //`${lang.enabled}`
                    } else {
                        return <Switch onChange={this.handleOnChange.bind(record['id'])} />; //`${lang.disabled}`
                    }
                },
            },
            {
                title: `${lang.operation}`,
                key: 'operation',
                render: (text, record) => (
                    <span>
                        <a href="javascript:;" onClick={this.handleModifyOutputTargetModal.bind([this, record])}>
                            {lang.lblModify}
                        </a>
                        &nbsp;&nbsp;
                        <a href="javascript:;" onClick={this.handleOutputTargetDelete.bind([this, record])}>
                            {lang.delete}
                        </a>
                    </span>
                ),
            },
        ];

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'monitoringLevel', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div>
                <div style={{ padding: '5px' }}>
                    <Button type="primary" onClick={this.handleOutputTargetModal.bind(this)}>
                        {lang.newOutputTarget}
                    </Button>
                </div>
                <div>
                    <Table dataSource={this.state.data} columns={columns} />
                </div>
                <NewOutputTargetModal
                    visible={this.state.newModalVisible}
                    modalRandom={this.state.modalRandom}
                    handleListTargets={this.handleListTargets.bind(this)}
                ></NewOutputTargetModal>
                <ModifyOutputTargetModal
                    visible={this.state.modifyModalVisible}
                    modalRandom={this.state.modalRandom}
                    targetId={this.state.targetId}
                    handleListTargets={this.handleListTargets.bind(this)}
                ></ModifyOutputTargetModal>
                <RemoveOutputTargetModal
                    visible={this.state.removeModalVisible}
                    modalRandom={this.state.modalRandom}
                    targetId={this.state.targetId}
                    handleListTargets={this.handleListTargets.bind(this)}
                ></RemoveOutputTargetModal>
            </div>
        );
    }

    handleOutputTargetDelete() {
        const randomValue = Math.random();
        this[0].setState({
            newModalVisible: false,
            removeModalVisible: true,
            modifyModalVisible: false,
            modalRandom: randomValue,
            targetId: this[1]['id'],
        });
    }

    handleModifyOutputTargetModal() {
        const randomValue = Math.random();
        console.log(this);
        this[0].setState({
            removeModalVisible: false,
            modifyModalVisible: true,
            newModalVisible: false,
            modalRandom: randomValue,
            targetId: this[1]['id'],
        });
    }

    handleListTargets() {
        outputApi.ListTargets().then((data) => {
            this.setState({
                data: data.body.targetModels,
                newModalVisible: false,
                removeModalVisible: false,
                modifyModalVisible: false,
            });
        });
    }

    handleOutputTargetModal() {
        const randomValue = Math.random();
        this.setState({
            newModalVisible: true,
            removeModalVisible: false,
            modifyModalVisible: false,
            modalRandom: randomValue,
        });
    }

    handleOnChange() {
        outputApi.EnabledTarget(this);
    }
}

OutputTargetManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: OutputTargetManagementPage,
    stateProps: ['appState', 'lang', 'parts', 'plants'],
    actionProps: ['setError'],
});
