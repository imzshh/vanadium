/**
 * Created by benyue.liu on 2017/7/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from '../components/ModalControl';
import { Modal, Radio, TimePicker, Switch, Select, Form } from 'antd';
import moment from 'moment';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;
const Option = Select.Option;

class ArchiveStrategySettingModal extends Component {
    constructor(props) {
        super(props);
        const { triggerMode, period, time, monthDay, weekDay, enabled, enablePublishingApproval } = props.data || {};
        this.state = {
            triggerMode: triggerMode || 'timing',
            period: period || 'day',
            time: time || null,
            monthDay: monthDay || 1,
            weekDay: weekDay || 'Sunday',
            enabled: enabled || false,
            enablePublishingApproval: enablePublishingApproval || false,
        };
    }

    render() {
        const { lang, visible, data } = this.props;
        const { triggerMode, period, time, monthDay, weekDay, enabled, enablePublishingApproval } = this.state;
        const weekOptions = lang.week;
        const monthDayValue = monthDay && '' + monthDay;
        const monthDays = [
            'firstDay',
            'lastDay',
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9,
            10,
            11,
            12,
            13,
            14,
            15,
            16,
            17,
            18,
            19,
            20,
            21,
            22,
            23,
            24,
            25,
            26,
            27,
            28,
            29,
            30,
            31,
        ];

        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };
        const selectStyle = {
            width: 100,
        };

        const timeFormat = 'HH:mm';
        return (
            <ModalControl
                visible={visible}
                title={lang.archivesStrategy}
                onOk={this.handleSureFormSetting.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <div className="v-archives-strategy-setting">
                    <Form>
                        <FormItem {...formItemLayout} label={lang.enableArchive}>
                            <Switch checked={enabled} onChange={this.handleListenEnableChange.bind(this)} />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.triggerMode}>
                            <RadioGroup value={triggerMode} onChange={this.handleListenTriggerModeChange.bind(this)}>
                                <Radio value="timing">{lang.timedArchivedReport}</Radio>
                                <Radio value="sample">{lang.sampleArchivedReport}</Radio>
                            </RadioGroup>
                        </FormItem>
                        {triggerMode == 'timing' && (
                            <FormItem {...formItemLayout} label={lang.triggerInterval}>
                                <RadioGroup value={period} onChange={this.handleListenTimeTypeChange.bind(this)}>
                                    <Radio value="day">{lang.daily}</Radio>
                                    <Radio value="week">{lang.weekly}</Radio>
                                    <Radio value="month">{lang.monthly}</Radio>
                                </RadioGroup>
                            </FormItem>
                        )}
                        {triggerMode == 'timing' && period == 'week' && (
                            <FormItem {...formItemLayout} label={lang.weekTrigger}>
                                <Select value={weekDay} style={selectStyle} onChange={this.handleListenWeekDayChange.bind(this)}>
                                    <Option key="0" value="Sunday">
                                        {weekOptions && weekOptions[0]}
                                    </Option>
                                    <Option key="1" value="Monday">
                                        {weekOptions && weekOptions[1]}
                                    </Option>
                                    <Option key="2" value="Tuesday">
                                        {weekOptions && weekOptions[2]}
                                    </Option>
                                    <Option key="3" value="Wednesday">
                                        {weekOptions && weekOptions[3]}
                                    </Option>
                                    <Option key="4" value="Thursday">
                                        {weekOptions && weekOptions[4]}
                                    </Option>
                                    <Option key="5" value="Friday">
                                        {weekOptions && weekOptions[5]}
                                    </Option>
                                    <Option key="6" value="Satday">
                                        {weekOptions && weekOptions[6]}
                                    </Option>
                                </Select>
                            </FormItem>
                        )}
                        {triggerMode == 'timing' && period == 'month' && (
                            <FormItem {...formItemLayout} label={lang.dayTrigger}>
                                <Select value={monthDayValue} style={selectStyle} onChange={this.handleListenMonthDayChange.bind(this)}>
                                    {monthDays.map((day) => {
                                        let name = day;
                                        if (day == 'firstDay') {
                                            name = lang.firstDay;
                                        } else if (day == 'lastDay') {
                                            name = lang.lastDay;
                                        }
                                        return (
                                            <Option key={day} value={day}>
                                                {name}
                                            </Option>
                                        );
                                    })}
                                </Select>
                            </FormItem>
                        )}
                        {triggerMode == 'timing' && (
                            <FormItem {...formItemLayout} label={lang.time}>
                                <TimePicker value={time && moment(time, timeFormat)} format={timeFormat} onChange={this.handleListenTimeChange.bind(this)} />
                            </FormItem>
                        )}
                        <FormItem {...formItemLayout} label={lang.enableReleaseReview}>
                            <Switch checked={enablePublishingApproval} onChange={this.handleListenEnablePublishingApprovalChange.bind(this)} />
                        </FormItem>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillReceiveProps(nextProps, nextState) {
        const { data } = this.props;
        if (nextProps.data != data && nextProps.visible) {
            const { enabled, enablePublishingApproval, triggerMode, period, time, monthDay, weekDay } = nextProps.data || {};
            this.setState({
                enabled: enabled || false,
                enablePublishingApproval: enablePublishingApproval || false,
                triggerMode: triggerMode || 'timing',
                period: period || 'day',
                time: time || null,
                monthDay: monthDay || 1,
                weekDay: weekDay || 'Sunday',
            });
        }
    }

    handleListenEnableChange(checked) {
        this.setState({
            enabled: checked,
        });
    }

    handleListenEnablePublishingApprovalChange(checked) {
        this.setState({
            enablePublishingApproval: checked,
        });
    }

    handleListenWeekDayChange(value) {
        this.setState({
            weekDay: value,
        });
    }

    handleListenMonthDayChange(value) {
        this.setState({
            monthDay: value,
        });
    }

    handleListenTimeChange(time, timeString) {
        this.setState({
            time: timeString,
        });
    }

    handleListenTimeTypeChange(e) {
        this.setState({
            period: e.target.value,
        });
    }

    handleListenTriggerModeChange(e) {
        this.setState({
            triggerMode: e.target.value,
        });
    }

    handleSureFormSetting() {
        const { onSure, data } = this.props;
        const { enabled, enablePublishingApproval, triggerMode, period, time, monthDay, weekDay } = this.state;
        let archiveStrategy = { enabled, enablePublishingApproval, triggerMode, period, time, monthDay, weekDay };
        data && (archiveStrategy = Object.assign({}, data, archiveStrategy));
        onSure && onSure(archiveStrategy);
    }

    handleCancelModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }
}

export default reduxUtility.connectComponent({
    component: ArchiveStrategySettingModal,
    stateProps: ['lang'],
    actionProps: [],
});
