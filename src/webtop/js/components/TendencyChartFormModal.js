/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Button, Form, Modal, Radio, Checkbox, Input, message } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class TendencyChartFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            chartType: 'line',
            valueType: 'deviation',
            isShowNullValue: false,
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { isShowNullValue, chartType, valueType } = this.state;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12, offset: 1 },
        };
        return (
            <ModalControl
                maskClosable={false}
                title={lang.tendencyChartSet}
                visible={visible}
                onOk={this.handleSureFormData.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.chartType}>
                            <RadioGroup value={chartType} onChange={this.handleChartTypeChanged.bind(this)}>
                                <RadioButton key="line" value="line">
                                    {lang.line}
                                </RadioButton>
                                <RadioButton key="bar" value="bar">
                                    {lang.bar}
                                </RadioButton>
                            </RadioGroup>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.showValue}>
                            <RadioGroup value={valueType} onChange={this.handleValueTypeChanged.bind(this)}>
                                <RadioButton key="a" value="deviation">
                                    {lang.deviation}
                                </RadioButton>
                                <RadioButton key="b" value="measured">
                                    {lang.measured}
                                </RadioButton>
                            </RadioGroup>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.isShowNullValue}>
                            <Checkbox defaultChecked={isShowNullValue} onChange={this.handleShowNullValueChanged.bind(this)} />
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { formData } = this.props;
        if (formData) {
            const { chartType, valueType, isShowNullValue } = formData;
            this.setState({
                chartType: chartType || 'line',
                valueType: valueType || 'deviation',
                isShowNullValue: isShowNullValue !== undefined ? isShowNullValue : false,
            });
        }
    }

    handleChartTypeChanged(e) {
        this.setState({
            chartType: e.target.value,
        });
    }

    handleShowNullValueChanged(e) {
        this.setState({
            isShowNullValue: e.target.checked,
        });
    }

    handleValueTypeChanged(e) {
        this.setState({
            valueType: e.target.value,
        });
    }

    handleSureFormData() {
        const { onChange, onShowModal } = this.props;
        if (onChange) {
            const { isShowNullValue, chartType, valueType } = this.state;
            const options = { isShowNullValue, chartType, valueType };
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
    component: TendencyChartFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
