/**
 * Created by benyue.liu on 2016/11/10.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Button, Form, Modal, Radio, DatePicker, InputNumber } from 'antd';
import moment from 'moment';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class CiiChartFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            timeFrom: undefined,
            timeTo: undefined,
            statisticPeriodType: 1,
            targetLineValue: 3,
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { timeFrom, timeTo, statisticPeriodType, targetLineValue } = this.state;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };
        const dateFormat = 'YYYY/MM/DD HH:mm:ss';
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
                        <Form.Item {...formItemLayout} label={lang.reportType}>
                            <RadioGroup value={statisticPeriodType} onChange={this.handleReportTypeChanged.bind(this)}>
                                <RadioButton key="a" value={1}>
                                    {lang.hourly}
                                </RadioButton>
                                <RadioButton key="b" value={2}>
                                    {lang.daily}
                                </RadioButton>
                                <RadioButton key="c" value={4}>
                                    {lang.weekly}
                                </RadioButton>
                                <RadioButton key="d" value={8}>
                                    {lang.monthly}
                                </RadioButton>
                            </RadioGroup>
                        </Form.Item>
                        <Form.Item label={lang.startTime} {...formItemLayout}>
                            <DatePicker
                                showTime
                                format={dateFormat}
                                onChange={this.handleTimeFromChanged.bind(this)}
                                value={timeFrom ? moment(timeFrom, dateFormat) : null}
                            />
                        </Form.Item>
                        <Form.Item label={lang.endTime} {...formItemLayout}>
                            <DatePicker
                                showTime
                                format={dateFormat}
                                onChange={this.handleTimeToChanged.bind(this)}
                                value={timeTo ? moment(timeTo, dateFormat) : null}
                            />
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.targetLine}>
                            <InputNumber min={0} max={100} value={targetLineValue} onChange={this.onTargetLineValueChanged.bind(this)} step={0.01} />
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { formData } = this.props;
        if (formData) {
            const { timeFrom, timeTo, statisticPeriodType, targetLineValue } = formData;
            this.setState({
                timeFrom: timeFrom || undefined,
                timeTo: timeTo || undefined,
                statisticPeriodType: statisticPeriodType || 1,
                targetLineValue: targetLineValue || 3,
            });
        }
    }

    handleReportTypeChanged(e) {
        this.setState({
            statisticPeriodType: e.target.value,
        });
    }

    handleTimeFromChanged(value, dateStr) {
        this.setState({
            timeFrom: dateStr,
        });
    }

    handleTimeToChanged(value, dateStr) {
        this.setState({
            timeTo: dateStr,
        });
    }

    onTargetLineValueChanged(value) {
        this.setState({
            targetLineValue: value,
        });
    }

    handleSureFormData() {
        const { onChange, onShowModal } = this.props;
        if (onChange) {
            const { timeFrom, timeTo, statisticPeriodType, targetLineValue } = this.state;
            const options = { timeFrom, timeTo, statisticPeriodType, targetLineValue };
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
    component: CiiChartFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
