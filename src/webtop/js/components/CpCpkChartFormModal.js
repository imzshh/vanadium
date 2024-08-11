/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Form, Modal, Radio, Checkbox } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const CheckboxGroup = Checkbox.Group;

class CpCpkChartFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            showFormatter: 'percentage',
            reportStatType: 'Cp',
            isLabel: true,
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { showFormatter, reportStatType, isLabel } = this.state;
        const options = [
            { label: 'X', value: 'x' },
            { label: 'Y', value: 'y' },
            { label: 'Z', value: 'z' },
        ];
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };
        return (
            <ModalControl
                maskClosable={false}
                title={lang.cpCpkSet}
                visible={visible}
                onOk={this.handleSureFormData.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.arguments}>
                            <RadioGroup value={reportStatType} onChange={this.handleArgumentsChanged.bind(this)}>
                                <RadioButton key="cp" value="Cp">
                                    CP
                                </RadioButton>
                                <RadioButton key="cpk" value="Cpk">
                                    CPK
                                </RadioButton>
                                <RadioButton key="pp" value="Pp">
                                    PP
                                </RadioButton>
                                <RadioButton key="ppk" value="Ppk">
                                    PPK
                                </RadioButton>
                            </RadioGroup>
                        </Form.Item>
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
                        <Form.Item {...formItemLayout} label={lang.showLabel}>
                            <Checkbox checked={isLabel} onChange={this.handleIsShowBarLabelChange.bind(this)} />
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { formData } = this.props;
        if (formData) {
            const { showFormatter, reportStatType, isLabel } = formData;
            this.setState({
                showFormatter: showFormatter || 'percentage',
                reportStatType: reportStatType || 'Cp',
                isLabel: isLabel === undefined ? true : isLabel,
            });
        }
    }

    handleIsShowBarLabelChange(e) {
        this.setState({
            isLabel: e.target.checked,
        });
    }

    handleArgumentsChanged(e) {
        this.setState({
            param: e.target.value,
        });
    }

    handleShowTypeChanged(e) {
        this.setState({
            showFormatter: e.target.value,
        });
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.setState({});
    }

    handleSureFormData() {
        const { onChange, onShowModal } = this.props;
        if (onChange) {
            const { showFormatter, reportStatType, isLabel } = this.state;
            const options = { showFormatter, reportStatType, isLabel };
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
    component: CpCpkChartFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
