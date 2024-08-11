/**
 * Created by Administrator on 2016-6-29.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import { Button, Card, message, Modal, InputNumber, Tag, Input, Alert, Form } from 'antd';
import ModalControl from './ModalControl';

class LimitSettingCard extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
            sixSigmaSpec: 3,
            sixSigmaReject: 4,
        };
    }

    render() {
        const { lang } = this.props;
        const { sixSigmaSpec, sixSigmaReject } = this.state;

        return (
            <div className="v-sixSigma-limit-btn">
                <Button onClick={() => this.handleShowModalClick(true)}>{lang.thresholdSetting}</Button>
                <ModalControl
                    maskClosable={false}
                    title={lang.settingSixSigmaThreshold}
                    visible={this.state.modalVisible}
                    onOk={() => this.handleHideModalOK(false)}
                    onCancel={() => this.handleHideModalCancel(false)}
                    width="400px"
                >
                    <Form horizontal>
                        <Form.Item>
                            <div className="sixSigmaLimit-form1">
                                <div className="sixSigmaLimit-form-green"></div>
                                <InputNumber step={0.01} value={sixSigmaSpec} onChange={this.getChangeValueSpec.bind(this)} />> 6σ
                            </div>
                        </Form.Item>
                        <Form.Item>
                            <div className="sixSigmaLimit-form2">
                                <div className="sixSigmaLimit-form-orange"></div> {sixSigmaReject} >6σ ≥ {sixSigmaSpec}
                            </div>
                        </Form.Item>
                        <Form.Item>
                            <div className="sixSigmaLimit-form3">
                                {' '}
                                <div className="sixSigmaLimit-form-red"></div>
                                6σ ≥
                                <InputNumber
                                    className="sixSigmaLimit-form3-input"
                                    step={0.01}
                                    value={sixSigmaReject}
                                    onChange={this.getChangeValueReject.bind(this)}
                                />
                            </div>
                        </Form.Item>
                    </Form>
                </ModalControl>
            </div>
        );
    }
    getChangeValueSpec(value) {
        this.setState({
            sixSigmaSpec: value,
        });
    }
    getChangeValueReject(value) {
        this.setState({
            sixSigmaReject: value,
        });
    }
    handleHideModalCancel(visible) {
        this.setState({
            modalVisible: visible,
        });
    }

    handleHideModalOK(visible) {
        const { lang } = this.props;
        if (this.state.sixSigmaSpec >= this.state.sixSigmaReject) {
            message.error(lang.setSixSigmaRedRegionMustGreaterThanGreenRegionValue);
        } else {
            this.props.onChange({ sixSigmaSpec: this.state.sixSigmaSpec, sixSigmaReject: this.state.sixSigmaReject });
            this.setState({
                modalVisible: visible,
            });
        }
    }

    handleShowModalClick() {
        const { sixSigmaSpec, sixSigmaReject } = this.props;
        this.setState({
            modalVisible: true,
            sixSigmaSpec: sixSigmaSpec,
            sixSigmaReject: sixSigmaReject,
        });
    }
}

export default reduxUtility.connectComponent({
    component: LimitSettingCard,
    stateProps: ['lang'],
    actionProps: [],
});
