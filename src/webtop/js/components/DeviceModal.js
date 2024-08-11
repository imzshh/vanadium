/**
 * Created by benyue.liu on 2016/5/22.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { addFixture, deleteFixture } from '../apis/dimensionsApi';
import * as stationApi from '../apis/stationApi';
import * as fixtureApi from '../apis/fixtureApi';

import ModalControl from './ModalControl';
import { Button, message, Tree, Modal, Menu } from 'antd';
const confirm = Modal.confirm;
const TreeNode = Tree.TreeNode;
const MenuItem = Menu.Item;

class DeviceModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            visible: false,
            currentFixtures: '',
            currentStation: '',
            currentFixturesOfStation: [],
            fixturesOfStation: [],
            stations: [],
        };
    }

    render() {
        let { lang, appState, fixtures } = this.props;
        let { visible, currentFixtures, currentStation, currentFixturesOfStation, stations, fixturesOfStation } = this.state;

        const loopMenu = (data) =>
            data.map((menu) => {
                return <MenuItem key={menu.id}>{menu.name}</MenuItem>;
            });

        return (
            <ModalControl
                maskClosable={false}
                title={lang.pointRelevantDevice}
                visible={this.props.deviceVisible}
                footer={null}
                onCancel={this.handleCancel.bind(this)}
            >
                <div className="v-toolbar v-btn-list-padding v-div-border-bottom">
                    <Button type="primary" onClick={this.handleAddDeviceClick.bind(this)}>
                        {lang.addDevice}
                    </Button>
                    <Button onClick={this.handleDeleteDeviceClick.bind(this)}>{lang.deleteDevice}</Button>
                    <ModalControl
                        maskClosable={false}
                        style={{ display: 'InlineBlock' }}
                        title={lang.selectDevice}
                        visible={visible}
                        onCancel={this.handleSelectDeviceCancel.bind(this)}
                        onOk={this.handleSelectDeviceOk.bind(this)}
                    >
                        <div className="stations-menu">
                            <Menu selectedKeys={[currentStation]} onClick={this.handleStationSelect.bind(this)}>
                                {loopMenu(stations)}
                            </Menu>
                        </div>
                        <div className="stations-fixtures-menu">
                            <Menu selectedKeys={currentFixturesOfStation} onClick={this.handleFixtureSelect.bind(this)}>
                                {loopMenu(fixturesOfStation)}
                            </Menu>
                        </div>
                    </ModalControl>
                </div>
                <div>
                    <Menu className="fixtures-menu" selectedKeys={[currentFixtures]} onClick={this.handleDeviceSelect.bind(this)}>
                        {loopMenu(fixtures)}
                    </Menu>
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleAddDeviceClick() {
        stationApi
            .listProductStations()
            .then(({ response, body }) => {
                this.setState({
                    stations: body.stations,
                    visible: true,
                    currentFixtures: '',
                    currentStation: '',
                    currentFixturesOfStation: [],
                    fixturesOfStation: [],
                });
            })
            .catch((error) => {
                message.error(error.message);
            });
    }

    handleDeleteDeviceClick() {
        let { lang, feature } = this.props;
        let { currentFixtures } = this.state;
        if (currentFixtures.length < 1) {
            return;
        }
        let options = {
            dimensionId: feature.key,
            fixtureId: currentFixtures,
        };
        confirm({
            title: lang.confirmDeleteDevice,
            onOk: () => {
                deleteFixture(options)
                    .then(({ response, body }) => {
                        if (this.isMountedFlag) {
                            message.success(lang.deletedSuccessfully);
                            this.setState({
                                currentFixtures: '',
                            });
                        }
                    })
                    .then(() => {
                        this.props.onListDevices();
                    })
                    .catch((err) => {
                        this.props.setError(err);
                    });
            },
            onCancel() {},
        });
    }

    handleDeviceSelect(selectedKeys) {
        this.setState({
            currentFixtures: selectedKeys.key,
        });
    }

    handleStationSelect(selectedKeys) {
        const stationId = selectedKeys.key;
        fixtureApi
            .listFixtures(stationId)
            .then(({ response, body }) => {
                this.setState({
                    currentStation: stationId,
                    fixturesOfStation: body.fixtures,
                    currentFixturesOfStation: [],
                });
            })
            .catch((error) => {
                message.error(error.message);
            });
    }

    handleFixtureSelect(selectedKeys) {
        const { currentFixturesOfStation } = this.state;
        const selectKey = selectedKeys.key;
        const index = currentFixturesOfStation.indexOf(selectKey);
        if (index < 0) {
            currentFixturesOfStation.push(selectKey);
        } else {
            currentFixturesOfStation.splice(index, 1);
        }
        this.setState({
            currentFixturesOfStation: currentFixturesOfStation,
        });
    }

    handleSelectDeviceCancel() {
        this.setState({
            visible: false,
        });
    }

    handleSelectDeviceOk() {
        let { lang, feature } = this.props;
        let { currentFixturesOfStation } = this.state;
        let fixtureIds = [];
        currentFixturesOfStation.forEach((item) => {
            fixtureIds.push(parseInt(item, 10));
        });
        if (fixtureIds.length < 1) {
            return;
        }
        let options = {
            dimensionId: feature.key,
            fixtureIds: fixtureIds,
        };
        addFixture(options)
            .then(({ response, body }) => {
                message.success(lang.addSuccessfully);
                if (this.isMountedFlag) {
                    this.setState({
                        currentFixtures: '',
                        visible: false,
                    });
                }
            })
            .then(() => {
                this.props.onListDevices();
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    handleCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: DeviceModal,
    stateProps: ['appState', 'lang'],
    actionProps: ['setError'],
});
