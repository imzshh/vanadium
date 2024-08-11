/**
 * Created by benyue.liu on 2016/11/8.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import moment from 'moment';

import ModalControl from './ModalControl';
import { Form, Modal, Radio, Checkbox, DatePicker } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class QualificationRateFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportGroupType: 'cycle',
            isTrendSelected: false,
            isRejectSelected: false,
            isSpecSelected: true,
            isUndeterminedSelected: false,
            period: '2',
            showType: 'percentage',
            periodDate: undefined,
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { reportGroupType, isTrendSelected, isSpecSelected, isRejectSelected, isUndeterminedSelected, periodDate, period, showType } = this.state;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };
        return (
            <ModalControl
                maskClosable={false}
                title={lang.percentageOfPassSet}
                visible={visible}
                onOk={this.handleSureFormData.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.queryMode}>
                            <RadioGroup onChange={this.handleQueryTypeChanged.bind(this)} value={reportGroupType}>
                                <RadioButton key="cycle" value="cycle">
                                    {lang.sample}
                                </RadioButton>
                                <RadioButton key="region" value="region">
                                    {lang.region}
                                </RadioButton>
                                <RadioButton key="period" value="period">
                                    {lang.time}{' '}
                                </RadioButton>
                            </RadioGroup>
                        </Form.Item>
                        {reportGroupType == 'period' ? (
                            <Form.Item {...formItemLayout} label={lang.dateSelect}>
                                <DatePicker value={periodDate ? moment(periodDate, 'YYYY-MM-DD') : null} onChange={this.handleDateSelectChanged.bind(this)} />
                                <br />
                            </Form.Item>
                        ) : (
                            ''
                        )}
                        {reportGroupType == 'period' ? (
                            <Form.Item {...formItemLayout} label={<div></div>}>
                                <RadioGroup value={period} onChange={this.handleDateDataSelectChanged.bind(this)}>
                                    <Radio key="day" style={radioStyle} value="2">
                                        {lang.selectCurrentDayData}{' '}
                                    </Radio>
                                    <Radio key="week" style={radioStyle} value="4">
                                        {lang.selectCurrentWeekData}{' '}
                                    </Radio>
                                    <Radio key="month" style={radioStyle} value="8">
                                        {lang.selectCurrentMonthData}{' '}
                                    </Radio>
                                </RadioGroup>
                            </Form.Item>
                        ) : (
                            ''
                        )}
                        <Form.Item {...formItemLayout} label={lang.productionTrend}>
                            <Checkbox checked={isTrendSelected} onChange={this.handleTrendChanged.bind(this)}>
                                Trend
                            </Checkbox>
                            <br />
                            <Checkbox checked={isSpecSelected} onChange={this.handleSpecChanged.bind(this)} disabled>
                                Spec
                            </Checkbox>
                            <br />
                            <Checkbox checked={isRejectSelected} onChange={this.handleRejectChanged.bind(this)}>
                                Reject
                            </Checkbox>
                            <br />
                            <Checkbox checked={isUndeterminedSelected} onChange={this.handleUndeterminedChanged.bind(this)}>
                                Undetermined
                            </Checkbox>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.showFormatter}>
                            <RadioGroup value={showType} onChange={this.handleShowTypeChanged.bind(this)}>
                                <RadioButton key="number" value="number">
                                    {lang.amount}
                                </RadioButton>
                                <RadioButton key="percentage" value="percentage">
                                    {lang.percentage}
                                </RadioButton>
                            </RadioGroup>
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { formData } = this.props;
        if (formData) {
            const { reportGroupType, isTrendSelected, isRejectSelected, isSpecSelected, isUndeterminedSelected, period, showType, periodDate } = formData;
            this.setState({
                reportGroupType: reportGroupType || 'cycle',
                isTrendSelected: isTrendSelected !== undefined ? isTrendSelected : false,
                isRejectSelected: isRejectSelected !== undefined ? isRejectSelected : false,
                isSpecSelected: isSpecSelected !== undefined ? isSpecSelected : true,
                isUndeterminedSelected: isUndeterminedSelected !== undefined ? isUndeterminedSelected : false,
                period: period || '2',
                showType: showType || 'percentage',
                periodDate: periodDate || undefined,
            });
        }
    }

    handleShowTypeChanged(e) {
        this.setState({
            showType: e.target.value,
        });
    }

    handleQueryTypeChanged(e) {
        this.setState({
            reportGroupType: e.target.value,
        });
    }

    handleTrendChanged(e) {
        this.setState({
            isTrendSelected: e.target.checked,
        });
    }

    handleSpecChanged(e) {
        this.setState({
            isSpecSelected: e.target.checked,
        });
    }

    handleRejectChanged(e) {
        this.setState({
            isRejectSelected: e.target.checked,
        });
    }

    handleUndeterminedChanged(e) {
        this.setState({
            isUndeterminedSelected: e.target.checked,
        });
    }

    handleDateSelectChanged(values) {
        this.setState({
            periodDate: values ? values.format('YYYY-MM-DD') : values,
        });
    }

    handleDateDataSelectChanged(e) {
        this.setState({
            period: e.target.value,
        });
    }

    handleSureFormData() {
        const { onChange, onShowModal } = this.props;
        const { reportGroupType, isTrendSelected, isSpecSelected, isRejectSelected, isUndeterminedSelected, periodDate, period, showType } = this.state;
        if (onChange) {
            const options = { reportGroupType, isTrendSelected, isSpecSelected, isRejectSelected, isUndeterminedSelected, periodDate, period, showType };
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
    component: QualificationRateFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
