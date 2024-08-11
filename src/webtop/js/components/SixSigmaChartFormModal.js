/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Form, Modal, InputNumber, Radio } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class SixSigmaChartFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            showFormatter: 'percentage',
            sixSigmaReject: 4,
            sixSigmaSpec: 3,
        };
    }

    render() {
        const { lang, visible, onlyThreshold } = this.props;
        const { showFormatter, sixSigmaReject, sixSigmaSpec } = this.state;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };
        const formItemLayoutNoLabel = {
            wrapperCol: { span: 12, offset: 8 },
        };
        return (
            <ModalControl
                maskClosable={false}
                title={lang.sixSigmaSet}
                visible={visible}
                onOk={this.handleSureFormData.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.threshold}>
                            <span className="v-span-one">
                                <InputNumber step={0.01} value={sixSigmaSpec} onChange={this.getSetSpecValueChange.bind(this)} />> 6σ
                            </span>
                        </Form.Item>
                        <Form.Item {...formItemLayoutNoLabel}>
                            <span className="v-span-two">
                                {sixSigmaReject} >6σ ≥ {sixSigmaSpec}
                            </span>
                        </Form.Item>
                        <Form.Item {...formItemLayoutNoLabel}>
                            <span className="v-span-three">
                                6σ ≥
                                <InputNumber
                                    className="sixSigmaLimit-form3-input"
                                    step={0.01}
                                    value={sixSigmaReject}
                                    onChange={this.getSetRejectValueChange.bind(this)}
                                />
                            </span>
                        </Form.Item>
                        {onlyThreshold ? (
                            ''
                        ) : (
                            <Form.Item {...formItemLayout} label={lang.showFormatter}>
                                <RadioGroup value={showFormatter} onChange={this.handleShowTypeChanged.bind(this)}>
                                    <RadioButton key="number" value="number">
                                        {lang.amount}
                                    </RadioButton>
                                    <RadioButton key="percentage" value="percentage">
                                        {lang.percentage}
                                    </RadioButton>
                                </RadioGroup>
                            </Form.Item>
                        )}
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { formData } = this.props;
        if (formData) {
            const { showFormatter, sixSigmaReject, sixSigmaSpec } = formData;
            this.setState({
                showFormatter: showFormatter || 'number',
                sixSigmaReject: sixSigmaReject || 4,
                sixSigmaSpec: sixSigmaSpec || 3,
            });
        }
    }

    getSetSpecValueChange(value) {
        this.setState({
            sixSigmaSpec: value,
        });
    }

    getSetRejectValueChange(value) {
        this.setState({
            sixSigmaReject: value,
        });
    }

    handleShowTypeChanged(e) {
        this.setState({
            showFormatter: e.target.value,
        });
    }

    handleSureFormData() {
        const { onChange, onShowModal } = this.props;
        const { showFormatter, sixSigmaReject, sixSigmaSpec } = this.state;
        if (onChange) {
            const options = { showFormatter, sixSigmaReject, sixSigmaSpec };
            onChange(options);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleCancelModal() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SixSigmaChartFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
