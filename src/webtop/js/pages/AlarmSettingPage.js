/**
 * Created by Administrator on 2016-7-8.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Menu, Modal, Button, Form, Input, Switch, InputNumber, Card, Table, Checkbox, message } from 'antd';
const confirm = Modal.confirm;

import AlarmConditionModal from '../components/AlarmConditionModal';
import DimensionAlarmTable from '../components/DimensionAlarmTable';
import SelectPointsForm from '../components/SelectPointsForm';
import SelectUsersModal from '../components/SelectUsersModal';
import LoadingControl from 'LoadingControl';

import * as alarmApi from '../apis/alarmEventsApi';

class AlarmSettingPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            AlarmConditionModal: Form.create()(AlarmConditionModal),
            alarmConditionModalVisible: false,
            pointData: null,
            conditions: [],
            pointsModalVisible: false,
            usersModalVisible: false,
            targetId: null,
            pointIndex: null,
            pointIds: null,
            userIndex: null,
            userId: null,
            name: '',
            enabled: true,
            alarmRules: [],
            minAbnormalTargetsCount: 1,
            followers: [],
            searchValue: '',
            isLoadingAlarmRule: false,
            isLoadingAlarmRules: false,
        };
        this.isSaveAlarmSettingInfo = true;
    }

    render() {
        const { lang, appState, plants, parts } = this.props;
        const { partId, alarmId } = this.props.params;

        const part = partId && parts.getById(partId);
        const canManageAlarmRule = part && webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'alarmRule', 'manage');
        if (!canManageAlarmRule) {
            return <div>No permission</div>;
        }

        const isLite = webtopUtility.isLiteApp(appState);
        let menuNodes = [];
        const {
            alarmConditionModalVisible,
            followers,
            conditions,
            minAbnormalTargetsCount,
            alarmRules,
            name,
            enabled,
            isLoadingAlarmRule,
            pointsModalVisible,
            usersModalVisible,
            pointData,
            searchValue,
            AlarmConditionModal,
            isLoadingAlarmRules,
        } = this.state;
        if (alarmRules) {
            alarmRules.map((item) => {
                if (searchValue) {
                    let name = item.name.toUpperCase();
                    let valueUp = searchValue.toUpperCase();
                    if (name.indexOf(valueUp) != -1 || alarmId == item.id) {
                        menuNodes.push(<Menu.Item key={item.id}>{item.name}</Menu.Item>);
                    }
                } else {
                    menuNodes.push(<Menu.Item key={item.id}>{item.name}</Menu.Item>);
                }
            });
        }
        let usersColumns = [
            {
                title: lang.users,
                dataIndex: 'memberName',
                width: 300,
            },
            {
                title: lang.smsNotification,
                render: (text, data, index) => {
                    let checked = false;
                    if (data.channels.indexOf('sms') != -1) {
                        checked = true;
                    }
                    return <Checkbox value="sms" checked={checked} onChange={this.handleSMSCheckBoxChange.bind(this, data)} />;
                },
                width: 100,
            },
            {
                title: lang.emailNotification,
                render: (text, data, index) => {
                    let checked = false;
                    if (data.channels.indexOf('email') != -1) {
                        checked = true;
                    }
                    return <Checkbox value="email" checked={checked} onChange={this.handleEmailCheckBoxChange.bind(this, data)} />;
                },
                width: 100,
            },
        ];
        if (isLite) {
            usersColumns = [
                {
                    title: lang.users,
                    dataIndex: 'memberName',
                    width: 500,
                },
            ];
        }

        let userData = [];
        if (followers) {
            followers.forEach((user) => {
                let obj = {
                    key: user.memberId,
                    memberName: user.memberName,
                };
                if (!isLite) {
                    obj.channels = user.channels;
                }
                userData.push(obj);
            });
        }

        let leftNavStyle = 'v-hide-div',
            leftNavNoData = 'v-no-data-prompt';
        if (alarmRules && alarmRules.length) {
            leftNavStyle = '';
            leftNavNoData = 'v-hide-div';
        }
        let usersTableParams = {
            columns: usersColumns,
            dataSource: [],
        };
        if (userData && userData.length) {
            usersTableParams = {
                columns: usersColumns,
                dataSource: userData,
                bodyStyle: { maxHeight: 200 },
                scroll: { x: false, y: true },
            };
        }

        const addUsersBtnStyle = userData && userData.length ? 'v-font-ver-top v-alarm-form-item-btn' : 'v-font-ver-top';
        const addPointsBtnStyle = conditions && conditions.length ? 'v-font-ver-top v-alarm-form-item-btn' : 'v-font-ver-top';
        return (
            <div className="v-relative-container">
                <div className="v-alarms-menu">
                    <div className="v-alarm-btn">
                        <div className="v-toolbar">
                            <Button onClick={this.handleAddAlarm.bind(this)}>{lang.add}</Button>
                            <Button onClick={this.handleDeleteAlarm.bind(this)}>{lang.delete}</Button>
                        </div>
                    </div>
                    <div className="v-alarm-search-input">
                        <Input
                            id="largeInput"
                            size="large"
                            placeholder={lang.query}
                            value={searchValue}
                            className="v-input-no-left-right-border"
                            onChange={this.handleSearchChanged.bind(this)}
                        />
                    </div>
                    {isLoadingAlarmRules ? (
                        <div className="v-alarm-list">
                            <LoadingControl isLoading={isLoadingAlarmRules} />
                        </div>
                    ) : (
                        <div className="v-alarm-list">
                            <div className={leftNavNoData}>{lang.noData}</div>
                            <div className={leftNavStyle}>
                                <Menu selectedKeys={[alarmId]} onClick={this.handleSelectedMenuNode.bind(this)}>
                                    {menuNodes}
                                </Menu>
                            </div>
                        </div>
                    )}
                </div>
                <div className="v-alarm-right-content">
                    {isLoadingAlarmRule ? (
                        <LoadingControl isLoading={isLoadingAlarmRule} />
                    ) : (
                        <ul className="v-show-ul">
                            <li className="v-alarm-form-item-title">{lang.alarmName}</li>
                            <li>
                                <Input style={{ width: 300 }} value={name} onChange={this.handleNameChange.bind(this)} />
                            </li>
                            <br />
                            <li className="v-font-ver-top v-alarm-form-item-title">{lang.informUser}</li>
                            {userData && userData.length ? (
                                <li>
                                    <Card className="v-table-no-border-bottom">
                                        <Table pagination={false} size="middle" style={{ height: 'auto', margin: '-24px' }} {...usersTableParams} />
                                    </Card>
                                </li>
                            ) : (
                                ''
                            )}

                            {userData && userData.length ? <br /> : ''}
                            <li className={addUsersBtnStyle}>
                                <Button onClick={this.handleAddUsers.bind(this)}>{lang.addUsers}</Button>
                                <SelectUsersModal
                                    onChange={this.getUserList.bind(this)}
                                    visible={usersModalVisible}
                                    onCancel={this.handleHideUserModal.bind(this)}
                                />
                            </li>
                            <br />
                            <li className="v-font-ver-top v-alarm-form-item-title">{lang.monitoringPoints}</li>
                            {conditions && conditions.length ? (
                                <li style={{ width: 'auto' }}>
                                    <Card className="v-table-no-border-bottom">
                                        <DimensionAlarmTable
                                            tableData={conditions}
                                            params={{ partId, alarmId }}
                                            onSet={this.handleSettingPoint.bind(this)}
                                            onDelete={this.handleDeletePoint.bind(this)}
                                        />
                                    </Card>
                                </li>
                            ) : (
                                ''
                            )}

                            {conditions && conditions.length ? <br /> : ''}
                            <li className={addPointsBtnStyle}>
                                <Button onClick={this.handleAddPoints.bind(this)}>{lang.addPoints}</Button>
                                <SelectPointsForm
                                    visible={pointsModalVisible}
                                    onCancel={this.handleDisplayPointsSelectedModal.bind(this)}
                                    partId={partId}
                                    onSelect={this.handleSelectedPointsSure.bind(this)}
                                />
                                <AlarmConditionModal
                                    visible={alarmConditionModalVisible}
                                    onCancel={this.handleHideAlarmSettingModal.bind(this)}
                                    data={pointData}
                                    onChange={this.getAlarmSettingFormValues.bind(this)}
                                />
                            </li>
                            <br />
                            <li className="v-alarm-form-item-title" />
                            <li>
                                {lang.inThePointsOfAbove} {lang.trigger}
                                <InputNumber
                                    style={{ margin: '5px 5px' }}
                                    value={minAbnormalTargetsCount}
                                    onChange={this.minAbnormalTargetsCountChange.bind(this)}
                                />
                                {lang.pcs} {lang.immediate} {lang.alarm}
                            </li>
                            <br />
                            <li className="v-alarm-form-item-title" />
                            <li>
                                <Switch
                                    checked={enabled || false}
                                    checkedChildren={lang.enabled}
                                    unCheckedChildren={lang.disabled}
                                    style={{ width: 60 }}
                                    onChange={this.handleSwitchEnableOrDisabled.bind(this)}
                                />
                            </li>
                            <br />
                            <li className="v-alarm-form-item-title" />
                            <li>
                                <Button type="primary" onClick={this.handleSaveAlarmSetting.bind(this)}>
                                    {lang.save}
                                </Button>
                            </li>
                        </ul>
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        const { alarmId } = this.props.params;
        this.isMountedFlag = true;
        this.getAlarmRules();
        if (alarmId) {
            this.getAlarmRuleDetails(alarmId);
        }
    }

    componentDidUpdate(nextProps, nextState) {
        const { alarmId, partId } = this.props.params;
        if (partId != nextProps.params.partId) {
            partId && this.getAlarmRules();
        }
        if (alarmId != nextProps.params.alarmId) {
            alarmId && this.getAlarmRuleDetails(alarmId);
            !alarmId &&
                this.setState({
                    conditions: [],
                    pointData: null,
                    targetId: null,
                    pointIndex: null,
                    pointIds: null,
                    userIndex: null,
                    userIds: null,
                    name: '',
                    enabled: true,
                    minAbnormalTargetsCount: 1,
                    followers: [],
                });
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSwitchEnableOrDisabled(checked) {
        this.setState({
            enabled: checked,
        });
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }

    handleAddAlarm() {
        const { partId } = this.props.params;
        const search = apiUtility.getSearch();
        this.context.router.push(`/parts/${partId}/partSetting/alarmSetting/new${search}`);
    }

    handleDeleteAlarm() {
        const { alarmId, partId } = this.props.params;
        if (!alarmId) {
            return;
        }
        const { lang } = this.props;
        const { name } = this.state;
        confirm({
            title: lang.sureDeleteAlarm(name),
            onOk: () => {
                alarmApi
                    .deleteAlarmRule(alarmId)
                    .then(({ request, body }) => {
                        message.success(lang.deletedSuccessfully);
                        const search = apiUtility.getSearch();
                        this.context.router.push(`/parts/${partId}/partSetting/alarmSetting${search}`);
                    })
                    .then(() => {
                        this.getAlarmRules();
                    })
                    .catch((err) => {
                        this.props.setError(err);
                    });
            },
            onCancel: () => {},
        });
    }

    handleAddPoints() {
        this.setState({
            pointsModalVisible: true,
        });
    }

    handleAddUsers() {
        this.setState({
            usersModalVisible: true,
        });
    }

    handleHideUserModal() {
        this.setState({
            usersModalVisible: false,
        });
    }

    handleNameChange(e) {
        this.setState({
            name: e.target.value,
        });
    }

    handleSelectedMenuNode(e) {
        const { partId, alarmId } = this.props.params;
        if (e.key && e.key != alarmId) {
            const search = apiUtility.getSearch();
            this.context.router.push(`/parts/${partId}/partSetting/alarmSetting/${e.key}${search}`);
        }
    }

    handleSelectedPointsSure(keys) {
        if (keys && keys.length) {
            this.setState({
                pointsModalVisible: false,
                pointIds: keys,
                pointData: null,
                targetId: null,
                pointIndex: null,
                AlarmConditionModal: Form.create()(AlarmConditionModal),
                alarmConditionModalVisible: true,
            });
        }
    }

    handleDisplayPointsSelectedModal() {
        this.setState({
            pointsModalVisible: false,
        });
    }

    getAlarmRuleDetails(alarmRuleId) {
        if (this.state.isLoadingAlarmRule) {
            return;
        }
        this.setState(
            {
                isLoadingAlarmRule: true,
            },
            () => {
                alarmApi
                    .detailsAlarmRule(alarmRuleId)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            const data = body.alarmRule;
                            const minCount = data.detail.minAbnormalTargetsCount;
                            this.setState({
                                name: data.name,
                                isLoadingAlarmRule: false,
                                enabled: !data.disabled,
                                followers: data.followers || [],
                                conditions: data.conditions || [],
                                minAbnormalTargetsCount: minCount || minCount === 0 ? minCount : 1,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoadingAlarmRule: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }

    getAlarmRules() {
        const { lang, setError } = this.props;
        const { partId } = this.props.params;
        if (!partId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState(
            {
                isLoadingAlarmRules: true,
            },
            () => {
                alarmApi
                    .listAlarmRules(partId)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                alarmRules: body.alarmRules,
                                isLoadingAlarmRules: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoadingAlarmRules: false,
                            });
                            setError(err);
                        }
                    });
            },
        );
    }

    handleSettingPoint(data, index) {
        this.setState({
            AlarmConditionModal: Form.create()(AlarmConditionModal),
            alarmConditionModalVisible: true,
            pointData: data.point,
            pointIndex: data.key,
            targetId: data.targetId,
            pointIds: [data.targetId],
        });
    }

    handleDeletePoint(data, index) {
        const { conditions } = this.state;
        let list = [];
        conditions.forEach((item, i) => {
            let isDelete = item.targetId == data.targetId && index == i;
            if (!isDelete) {
                list.push(item);
            }
        });
        this.setState({
            pointData: null,
            conditions: list,
        });
    }

    handleSMSCheckBoxChange(data) {
        const { followers } = this.state;
        let users = [];
        if (followers && followers.length) {
            users = [].concat(followers);
        }
        users.forEach((user) => {
            if (user.memberId == data.key) {
                let channels = user.channels;
                if (channels) {
                    let list = channels.split(',');
                    if (list.indexOf('sms') != -1) {
                        list.splice(list.indexOf('sms'), 1);
                        user.channels = list.join();
                    } else {
                        list.unshift('sms');
                        user.channels = list.join();
                    }
                } else {
                    user.channels = 'sms';
                }
            }
        });
        this.setState({
            followers: users,
        });
    }

    handleEmailCheckBoxChange(data) {
        const { followers } = this.state;
        let users = [];
        if (followers && followers.length) {
            users = [].concat(followers);
        }
        users.forEach((user) => {
            if (user.memberId == data.key) {
                let channels = user.channels;
                if (channels) {
                    let list = channels.split(',');
                    if (list.indexOf('email') != -1) {
                        list.splice(list.indexOf('email'), 1);
                        user.channels = list.join();
                    } else {
                        list.push('email');
                        user.channels = list.join();
                    }
                } else {
                    user.channels = 'email';
                }
            }
        });
        this.setState({
            followers: users,
        });
    }

    getUserList(data) {
        const { appState } = this.props;
        const { followers } = this.state;
        const isLite = webtopUtility.isLiteApp(appState);
        let list = [];
        if (followers && followers.length) {
            list = [].concat(followers);
        }
        data.forEach((item) => {
            let isExist = false;
            list.forEach((menu) => {
                if (item.key == menu.memberId) {
                    isExist = true;
                }
            });
            if (!isExist) {
                let obj = {
                    memberType: 'User',
                    memberId: item.key,
                    memberName: item.name,
                    channels: '',
                };
                if (isLite) {
                    obj.channels = 'email';
                }
                list.push(obj);
            }
        });
        this.setState({
            followers: list,
            usersModalVisible: false,
        });
    }

    getPointList(data) {
        const { conditions, targetId, pointIndex, pointIds } = this.state;
        if (!pointIds || !pointIds.length) {
            return;
        }
        let list = [];
        if (conditions && conditions.length) {
            list = [].concat(conditions);
        }
        if (targetId) {
            list.forEach((item, index) => {
                if (item.targetId == targetId && pointIndex === index) {
                    if (item.category != data.category) {
                        item.category = data.category;
                    }
                    if (item.detail != data.data) {
                        item.detail = data.data;
                    }
                }
            });
        } else {
            pointIds.forEach((item) => {
                let obj = {
                    targetType: 'Dimension',
                    targetId: item,
                    category: data.category,
                    detail: data.data,
                    enabled: true,
                };
                list.push(obj);
            });
        }
        this.setState({
            conditions: list,
            alarmConditionModalVisible: false,
        });
    }

    handleHideAlarmSettingModal() {
        const { lang } = this.props;
        confirm({
            title: lang.sureCancelAlarmSet,
            onOk: () => {
                this.setState({
                    alarmConditionModalVisible: false,
                });
            },
            onCancel: () => {},
        });
    }

    getAlarmSettingFormValues(values) {
        this.getPointList(values);
    }

    minAbnormalTargetsCountChange(value) {
        this.setState({
            minAbnormalTargetsCount: value,
        });
    }

    handleSaveAlarmSetting() {
        const { lang, setError } = this.props;
        const { partId, alarmId } = this.props.params;
        if (!partId) {
            message.error(lang.noSelectedPart);
            return;
        }
        if (!this.isSaveAlarmSettingInfo) {
            return;
        }
        this.isSaveAlarmSettingInfo = false;
        const { conditions, followers, minAbnormalTargetsCount, name, enabled } = this.state;
        let options = {
            alarmRule: {
                targetType: 'Model',
                targetId: parseInt(partId),
                category: 'cycleDetect',
                name: name,
                conditions: conditions,
                detail: {
                    minAbnormalTargetsCount: minAbnormalTargetsCount,
                },
                followers: followers,
                disabled: !enabled,
            },
        };
        if (alarmId) {
            alarmApi
                .updateAlarmSetting(options, alarmId)
                .then(({ request, body }) => {
                    if (this.isMountedFlag) {
                        message.success(lang.editSuccessfully);
                        this.isSaveAlarmSettingInfo = true;
                        this.setState({
                            pointData: null,
                        });
                    }
                })
                .then(() => {
                    this.getAlarmRules();
                })
                .catch((err) => {
                    if (this.isMountedFlag) {
                        this.isSaveAlarmSettingInfo = true;
                        setError(err);
                    }
                });
        } else {
            alarmApi
                .saveAlarmSetting(options)
                .then(({ request, body }) => {
                    if (this.isMountedFlag) {
                        message.success(lang.saveSuccess);
                        this.isSaveAlarmSettingInfo = true;
                        const alarmRule = body.alarmRule;
                        alarmRule && alarmRule.id && this.context.router.push(`/parts/${partId}/partSetting/alarmSetting/${alarmRule.id}`);
                        this.setState({
                            pointData: null,
                        });
                    }
                })
                .then(() => {
                    this.getAlarmRules();
                })
                .catch((err) => {
                    if (this.isMountedFlag) {
                        this.isSaveAlarmSettingInfo = true;
                        setError(err);
                    }
                });
        }
    }
}

AlarmSettingPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: AlarmSettingPage,
    stateProps: ['lang', 'appState', 'parts', 'plants', 'regions'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
