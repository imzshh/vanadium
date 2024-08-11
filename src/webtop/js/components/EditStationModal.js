/**
 * Created by benyue.liu on 2016/12/6.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Form, Modal, Input, message } from 'antd';

class EditStationModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            stationName: null,
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { stationName } = this.state;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12 },
        };
        return (
            <ModalControl
                maskClosable={false}
                title={lang.setStation}
                visible={visible}
                onOk={this.handleSureFormData.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <Form style={{ padding: '10px 0' }}>
                    <Form.Item {...formItemLayout} label={lang.station}>
                        <Input value={stationName} onChange={this.handleSetStationNameChange.bind(this)} />
                    </Form.Item>
                </Form>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { data } = this.props;
        if (data) {
            this.setState({
                stationName: data.name,
            });
        }
    }

    componentWillReceiveProps(nextProps) {
        const { visible, data } = nextProps;
        if (visible != this.props.visible && visible) {
            if (data) {
                this.setState({
                    stationName: data.name,
                });
            } else {
                this.setState({
                    stationName: null,
                });
            }
        }
    }

    handleSureFormData() {
        const { lang, data, onSure, onHide } = this.props;
        const { stationName } = this.state;
        if (!stationName) {
            message.error(lang.stationNotNull);
        }
        let station = { name: stationName };
        if (data) {
            station = Object.assign({}, data, { name: stationName });
        }
        if (onSure) {
            onSure(station);
        }
        if (onHide) {
            onHide();
        }
    }

    handleCancelModal() {
        const { onHide } = this.props;
        if (onHide) {
            onHide();
        }
    }

    handleSetStationNameChange(e) {
        this.setState({
            stationName: e.target.value,
        });
    }
}

export default reduxUtility.connectComponent({
    component: EditStationModal,
    stateProps: ['lang'],
    actionProps: [],
});
