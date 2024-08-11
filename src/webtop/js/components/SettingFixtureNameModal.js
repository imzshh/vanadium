/**
 * Created by benyue.liu on 2016/9/1.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Modal, Button, Form, Input, Select, message } from 'antd';
const Option = Select.Option;

class SettingFixtureNameModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            fixtureCode: '',
            fixtureId: '',
        };
        this.stationCode = null;
    }

    render() {
        const { lang, visible, stations, stationId } = this.props;
        const { fixtureCode, fixtureId } = this.state;
        this.loopShops(stations);
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12 },
        };
        let fixtures = null,
            fixtureList = [],
            testList = [];
        if (stations && stationId) {
            const model = stations.getById(stationId);
            fixtures = model ? model.get('fixtures') : null;
        }
        fixtures &&
            fixtures.forEach((fixture) => {
                const id = fixture.get('id');
                testList.push(id);
                fixtureList.push(
                    <Option key={id} value={id + ''}>
                        {fixture.get('name')}
                    </Option>,
                );
            });
        return (
            <ModalControl
                maskClosable={false}
                title={lang.addStation}
                visible={visible}
                onOk={this.handleSettingFixtureNameOk.bind(this)}
                onCancel={this.handleSettingCancel.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.station}>
                            <p className="ant-form-text">{this.stationCode}</p>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.benchmark}>
                            <Select value={fixtureId} onChange={this.handleFixtureObjChange.bind(this)} placeholder={lang.selectFixture}>
                                {fixtureList}
                            </Select>
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { data } = this.props;
        if (data) {
            this.setState({
                fixtureCode: data.name,
                fixtureId: data.fixtureId,
            });
        }
    }

    componentDidMount() {
        const { stationId, stations, listFixturesRequest } = this.props;
        if (stations && stationId) {
            const model = stations.getById(stationId);
            const fixtures = model ? model.get('fixtures') : null;
            !fixtures && listFixturesRequest(stationId);
        }
    }

    componentWillReceiveProps(nextProps) {
        const { visible, data } = nextProps;
        if (visible != this.props.visible && visible) {
            const { name, fixtureId } = data || {};
            this.setState({
                fixtureCode: name,
                fixtureId: fixtureId,
            });
        }
    }

    componentDidUpdate(nextProps, nextState) {
        const { stationId, stations, listFixturesRequest } = this.props;
        if (stationId != nextProps.stationId) {
            if (stations && stationId) {
                const model = stations.getById(stationId);
                const fixtures = model ? model.get('fixtures') : null;
                !fixtures && listFixturesRequest(stationId);
            }
        }
    }

    handleFixtureObjChange(value) {
        const { stationId, stations } = this.props;
        if (stations && stationId) {
            const model = stations.getById(stationId);
            const fixtures = model ? model.get('fixtures') : null;
            fixtures &&
                fixtures.forEach((fixture) => {
                    if (value == fixture.get('id')) {
                        this.setState({
                            fixtureId: value,
                            fixtureCode: fixture.get('name'),
                        });
                    }
                });
        }
    }

    handleSettingFixtureNameOk() {
        const { stations, onChange, onShowModal, data } = this.props;
        const { fixtureCode, fixtureId } = this.state;
        this.loopShops(stations);
        if (onChange) {
            let obj = {
                stationCode: this.stationCode,
                fixtureCode: fixtureCode,
                fixtureId: fixtureId,
            };
            if (data) {
                obj = Object.assign({}, data, obj);
            }
            onChange(obj);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleSettingCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }

    loopShops(stations) {
        const { stationId } = this.props;
        stations &&
            stations.map((station) => {
                if (station.get('id') == stationId) {
                    this.stationCode = station.get('name');
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: SettingFixtureNameModal,
    stateProps: ['lang', 'stationGroups', 'stations', 'fixtures'],
    actionProps: ['listStationsRequest', 'listFixturesRequest'],
});
