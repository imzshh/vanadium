/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Button, Form, Modal, InputNumber, Select, message } from 'antd';
const Option = Select.Option;

class ControlChartFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            controlChartModes: 'Average-Range',
            subGroupCapacity: 5,
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { subGroupCapacity, controlChartModes } = this.state;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12, offset: 1 },
        };
        return (
            <ModalControl
                maskClosable={false}
                title={lang.controlChartSet}
                visible={visible}
                onOk={this.handleSureFormData.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.controlChartModel}>
                            <Select value={controlChartModes} onChange={this.handleSelectControlChartModesChange.bind(this)}>
                                <Option value="Average-Range">{lang.averageAndRange}</Option>
                                <Option value="Average-StandardDeviation">{lang.averageAndStandardDeviation}</Option>
                                <Option value="Individual-MovingRange">{lang.individualMovingRange}</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.subGroupCapacity}>
                            <InputNumber value={subGroupCapacity} min={2} max={10} onChange={this.handleSubGroupCapacityChange.bind(this)} />
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { formData } = this.props;
        if (formData) {
            const { controlChartModes, subGroupCapacity } = formData;
            this.setState({
                controlChartModes: controlChartModes || 'Average-Range',
                subGroupCapacity: subGroupCapacity || subGroupCapacity === 0 || 5,
            });
        }
    }

    handleSubGroupCapacityChange(value) {
        this.setState({
            subGroupCapacity: value,
        });
    }

    handleSelectControlChartModesChange(value) {
        this.setState({
            controlChartModes: value,
        });
    }

    handleSureFormData() {
        const { onChange, onShowModal } = this.props;
        if (onChange) {
            const { subGroupCapacity, controlChartModes } = this.state;
            const options = { subGroupCapacity, controlChartModes };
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
    component: ControlChartFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
