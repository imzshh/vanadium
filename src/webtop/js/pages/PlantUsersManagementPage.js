/**
 * Created by benyue.liu on 2017/7/19.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import FontAwesome from 'FontAwesome';
import LoadingControl from 'LoadingControl';
import SelectUsersModal from '../components/SelectUsersModal';
import { Button, Tooltip, Menu, message, Table, Modal } from 'antd';
const confirm = Modal.confirm;

import * as plantApi from '../apis/plantApi';

class PlantUsersManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isUsersLoading: false,
            isPlantsLoading: false,
            usersModalVisible: false,
            userList: null,
        };
    }

    render() {
        const { lang, plants, appState } = this.props;
        const { plantId } = this.props.params;
        const { isUsersLoading, isPlantsLoading, usersModalVisible, userList } = this.state;

        const userColumns = [
            {
                title: lang.fullName,
                dataIndex: 'name',
            },
            {
                title: lang.userName,
                dataIndex: 'account',
            },
            {
                title: lang.operation,
                render: (text, data, index) => {
                    return (
                        <span className="v-operation-btn" onClick={() => this.handleRemoveUser(data)}>
                            {lang.remove}
                        </span>
                    );
                },
                width: 100,
            },
        ];

        const userDataSource = [];
        userList &&
            userList.forEach((user) => {
                userDataSource.push({
                    key: user.id,
                    name: user.name,
                    account: user.account,
                });
            });

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'plant', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div className="v-normal-page-container clearfix">
                {isPlantsLoading ? (
                    <div className="v-plant-nav-container">
                        <LoadingControl isLoading={isPlantsLoading} />
                    </div>
                ) : (
                    <div className="v-plant-nav-container">
                        {plants && plants.count() ? (
                            <Menu selectedKeys={[plantId]} onClick={this.handleSelectPlant.bind(this)}>
                                {plants.map((item) => {
                                    const plantId = item.get('id');
                                    const plantName = item.get('name');
                                    return (
                                        <Menu.Item key={plantId} id={plantId}>
                                            {plantName}
                                        </Menu.Item>
                                    );
                                })}
                            </Menu>
                        ) : (
                            <div className="v-no-data-prompt">{lang.noData}</div>
                        )}
                    </div>
                )}
                <div className="v-plant-content-container">
                    <Button type="primary" disabled={!plantId} onClick={this.handleAddPlantUsers.bind(this)}>
                        {lang.add}
                    </Button>
                    <SelectUsersModal
                        visible={usersModalVisible}
                        onCancel={this.handleCancelUsersModal.bind(this)}
                        onChange={this.handleSelectUsers.bind(this)}
                    />
                    {isUsersLoading ? (
                        <LoadingControl isLoading={isUsersLoading} style={{ height: 300 }} />
                    ) : (
                        <div className="v-plant-users v-report-template-menu">
                            <Table size="middle" columns={userColumns} dataSource={userDataSource} />
                        </div>
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { plants } = this.props;
        if (!plants || !plants.count()) {
            this.getPlants();
        }
        this.getPlantUsers();
    }

    componentDidUpdate(nextProps) {
        const { plantId } = this.props.params;
        if (plantId != nextProps.params.plantId) {
            this.getPlantUsers();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSelectPlant(e) {
        this.context.router.push(`/admin/plantUsers/${e.key}`);
    }

    handleAddPlantUsers() {
        const { plantId } = this.props.params;
        this.setState({
            usersModalVisible: true,
        });
    }

    handleCancelUsersModal() {
        this.setState({
            usersModalVisible: false,
        });
    }

    handleSelectUsers(users, keys) {
        const { plantId } = this.props.params;
        if (!keys || !keys.length) {
            return;
        }
        const options = {
            plantId: plantId,
            userIds: keys,
        };
        this.addPlantUserRequest(options);
    }

    getPlants() {
        const { listPlantsRequest } = this.props;
        this.setState(
            {
                isPlantsLoading: true,
            },
            () => {
                listPlantsRequest(() => {
                    this.setState({
                        isPlantsLoading: false,
                    });
                });
            },
        );
    }

    getPlantUsers() {
        const { plantId } = this.props.params;
        plantId &&
            this.setState(
                {
                    isUsersLoading: true,
                },
                () => {
                    this.listPlantUsersRequest(plantId);
                },
            );
    }

    handleRemoveUser(item) {
        if (item.key) {
            const { lang } = this.props;
            confirm({
                title: lang.confirmRemoveItem.replace('${name}', item.name),
                onOk: () => {
                    const { plantId } = this.props.params;
                    const options = {
                        plantId: plantId,
                        userId: item.key,
                    };
                    this.deletePlantUserRequest(options);
                },
                onCancel: () => {},
            });
        }
    }

    addPlantUserRequest(options) {
        const { lang, setError } = this.props;
        plantApi
            .createPlantUser(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        usersModalVisible: false,
                    });
                    message.success(lang.addSuccessfully);
                }
            })
            .then(() => {
                this.getPlantUsers();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        usersModalVisible: false,
                    });
                    setError(err);
                }
            });
    }

    deletePlantUserRequest(options) {
        const { lang, setError } = this.props;
        plantApi
            .deletePlantUser(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.getPlantUsers();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    setError(err);
                }
            });
    }

    listPlantUsersRequest(plantId) {
        const { lang, setError } = this.props;
        plantApi
            .listPlantUsers(plantId)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isUsersLoading: false,
                        userList: body.users,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isUsersLoading: false,
                    });
                    setError(err);
                }
            });
    }
}

PlantUsersManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: PlantUsersManagementPage,
    stateProps: ['lang', 'appState', 'plants'],
    actionProps: ['setError', 'listPlantsRequest'],
});
