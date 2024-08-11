import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import moment from 'moment';
import { Row, Col, Select, Input, Modal, TimePicker } from 'antd';
import * as plantApi from '../apis/plantApi';
import * as outputApi from '../apis/outputApi';

class ModifyOutputTargetModal extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            visible: false,
            plants: [],
            apiStyle: { display: 'block', marginTop: 5 },
            dbStyle: { display: 'none', marginTop: 5 },
            targetId: -1,
            targetType: 'api',
            plantId: -1,
            outputWay: '',
            targetServerAddress: '',
            apiKey: '',
            apiSecret: '',
            dbAddress: '',
            dbPort: '',
            userName: '',
            dbName: '',
            password: '',
            scheduleTime: moment('00:00:00', 'HH:mm:ss'),
            handleListTargets: {},
        };
    }

    handleOk() {
        let target = {};
        let targetConfig = {};
        switch (this.state.targetType) {
            case 'api':
                targetConfig.ApiEndpoint = this.state.targetServerAddress;
                targetConfig.ApiKey = this.state.apiKey;
                targetConfig.ApiSecret = this.state.apiSecret;
                targetConfig.Prefix = 'Cycle';
                target.targetType = 'api';
                break;
            case 'oracle':
                targetConfig.DbAddress = this.state.dbAddress;
                targetConfig.DbName = this.state.dbName;
                targetConfig.DbPort = this.state.dbPort;
                targetConfig.UserName = this.state.userName;
                targetConfig.Password = this.state.password;
                targetConfig.Prefix = 'Cycle';
                target.targetType = 'oracle';
                break;
            case 'sqlserver':
                targetConfig.DbAddress = this.state.dbAddress;
                targetConfig.DbName = this.state.dbName;
                targetConfig.DbPort = this.state.dbPort;
                targetConfig.UserName = this.state.userName;
                targetConfig.Password = this.state.password;
                targetConfig.Prefix = 'Cycle';
                target.targetType = 'sqlserver';
                break;
        }
        target.plantId = this.state.plantId;
        target.scheduleTime = this.state.scheduleTime.format('YYYY-MM-DD HH:mm:ss');
        target.enabled = true;
        target.targetConfig = JSON.stringify(targetConfig);
        console.log(target);
        if (this.state.targetId > -1) {
            outputApi.UpdateTarget(this.state.targetId, target).then((x) => {
                this.setState({
                    visible: false,
                });
                this.state.handleListTargets();
            });
        }
    }

    handleCancel() {
        this.setState({
            visible: false,
        });
    }

    componentWillReceiveProps(newProps) {
        this.setState({
            visible: newProps.visible,
            targetId: newProps.targetId,
            handleListTargets: newProps.handleListTargets,
        });
        const tid = newProps.targetId;
        if (tid > -1 && newProps.visible) {
            outputApi.GetTarget(tid).then((data) => {
                const target = data.body.target;
                const config = JSON.parse(target.targetConfig);
                switch (target.targetType) {
                    case 'api':
                        this.setState({
                            targetServerAddress: config.ApiEndpoint,
                            apiKey: config.ApiKey,
                            apiSecret: config.ApiSecret,
                            plantId: target.plantId,
                            scheduleTime: moment(target.scheduleTime),
                            targetType: 'api',
                            apiStyle: { display: 'block', marginTop: 5 },
                            dbStyle: { display: 'none', marginTop: 5 },
                        });
                        break;
                    case 'oracle':
                        this.setState({
                            dbAddress: config.DbAddress,
                            dbPort: config.DbPort,
                            userName: config.UserName,
                            dbName: config.DbName,
                            password: config.Password,
                            plantId: target.plantId,
                            scheduleTime: moment(target.scheduleTime),
                            targetType: 'oracle',
                            apiStyle: { display: 'none', marginTop: 5 },
                            dbStyle: { display: 'block', marginTop: 5 },
                        });
                        break;
                    case 'sqlserver':
                        this.setState({
                            dbAddress: config.DbAddress,
                            dbPort: config.DbPort,
                            userName: config.UserName,
                            dbName: config.DbName,
                            password: config.Password,
                            plantId: target.plantId,
                            scheduleTime: moment(target.scheduleTime),
                            targetType: 'sqlserver',
                            apiStyle: { display: 'none', marginTop: 5 },
                            dbStyle: { display: 'block', marginTop: 5 },
                        });
                        break;
                }
            });
        }
    }

    componentWillMount() {
        plantApi.listPlants().then((data) => {
            this.setState({ plants: data.body.plants });
        });
    }

    render() {
        const { lang } = this.props;
        const { plants } = this.state;
        const format = 'HH:mm';
        return (
            <div>
                <Modal title={lang.modifyOutputTarget} visible={this.state.visible} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                    <div style={{ margin: 10 }}>
                        <Row style={{ marginTop: 5 }}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.factory}</Col>
                            <Col span={10}>
                                <Select
                                    style={{ width: 120, float: 'left' }}
                                    onChange={this.handleSelectTargetChanged.bind(this)}
                                    defaultValue={this.state.plantiId}
                                    value={this.state.plantId}
                                >
                                    {plants.map((d) => (
                                        <Option value={d.id}>{d.name}</Option>
                                    ))}
                                </Select>
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={{ marginTop: 5 }}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.outputWay}</Col>
                            <Col span={10}>
                                <Select
                                    style={{ width: 120 }}
                                    onChange={this.handleSelectAddressChanged.bind(this)}
                                    defaultValue="api"
                                    value={this.state.targetType}
                                >
                                    <Option value="api">{lang.qawApi}</Option>
                                    <Option value="oracle">Oracle</Option>
                                    <Option value="sqlserver">SqlServer</Option>
                                </Select>
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={this.state.apiStyle}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.targetServerAddress}</Col>
                            <Col span={10}>
                                <Input
                                    placeholder={lang.targetServerAddress}
                                    onChange={this.handleTargetServerAddressChanged.bind(this)}
                                    value={this.state.targetServerAddress}
                                />
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={this.state.apiStyle}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.apiKey}*</Col>
                            <Col span={10}>
                                <Input placeholder={lang.apiKey} onChange={this.handleApiKeyChanged.bind(this)} value={this.state.apiKey} />
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={this.state.apiStyle}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.apiSecret}*</Col>
                            <Col span={10}>
                                <Input placeholder={lang.apiSecret} onChange={this.handleApiSecretChanged.bind(this)} value={this.state.apiSecret} />
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={this.state.dbStyle}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.dbAddress}</Col>
                            <Col span={10}>
                                <Input placeholder={lang.dbAddress} onChange={this.handleDbAddressChanged.bind(this)} value={this.state.dbAddress} />
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={this.state.dbStyle}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.dbPort}</Col>
                            <Col span={10}>
                                <Input placeholder={lang.dbPort} onChange={this.handleDbPortChanged.bind(this)} value={this.state.dbPort} />
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={this.state.dbStyle}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.dbName}</Col>
                            <Col span={10}>
                                <Input placeholder={lang.dbName} onChange={this.handleDbNameChanged.bind(this)} value={this.state.dbName} />
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={this.state.dbStyle}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.userName}</Col>
                            <Col span={10}>
                                <Input placeholder={lang.userName} onChange={this.handleUserNameChanged.bind(this)} value={this.state.userName} />
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={this.state.dbStyle}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.password}</Col>
                            <Col span={10}>
                                <Input placeholder={lang.password} onChange={this.handlePwdChanged.bind(this)} value={this.state.password} />
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                        <Row style={{ marginTop: 5 }}>
                            <Col span={4}></Col>
                            <Col span={6}>{lang.scheduleTime}</Col>
                            <Col span={10}>
                                <TimePicker
                                    onChange={this.handleTimePickerChanged.bind(this)}
                                    defaultValue={moment('00:00', format)}
                                    format={format}
                                    value={this.state.scheduleTime}
                                />
                            </Col>
                            <Col span={4}></Col>
                        </Row>
                    </div>
                </Modal>
            </div>
        );
    }

    handleSelectAddressChanged(value) {
        switch (value) {
            case 'api':
                this.setState({ apiStyle: { display: 'block', marginTop: 5 }, dbStyle: { display: 'none', marginTop: 5 }, targetType: 'api' });
                break;
            case 'oracle':
                this.setState({ apiStyle: { display: 'none', marginTop: 5 }, dbStyle: { display: 'block', marginTop: 5 }, targetType: 'oracle' });
                break;
            case 'sqlserver':
                this.setState({ apiStyle: { display: 'none', marginTop: 5 }, dbStyle: { display: 'block', marginTop: 5 }, targetType: 'sqlserver' });
                break;
        }
    }

    handleSelectTargetChanged(value) {
        this.setState({ plantId: value });
    }

    handleTimePickerChanged(time, timeString) {
        this.setState({ scheduleTime: time });
    }

    handlePwdChanged(e) {
        this.setState({ password: e.target.value });
    }

    handleUserNameChanged(e) {
        this.setState({ userName: e.target.value });
    }

    handleDbAddressChanged(e) {
        this.setState({ dbAddress: e.target.value });
    }

    handleDbPortChanged(e) {
        this.setState({ dbPort: e.target.value });
    }

    handleDbNameChanged(e) {
        this.setState({ dbName: e.target.value });
    }

    handleApiSecretChanged(e) {
        this.setState({ apiSecret: e.target.value });
    }

    handleApiKeyChanged(e) {
        this.setState({ apiKey: e.target.value });
    }

    handleTargetServerAddressChanged(e) {
        this.setState({ targetServerAddress: e.target.value });
    }
}

export default reduxUtility.connectComponent({
    component: ModifyOutputTargetModal,
    stateProps: ['lang', 'appState', 'regions', 'parts'],
    actionProps: [],
});
