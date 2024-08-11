/**
 * Created by Administrator on 2016/6/13 0013.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Form, DatePicker, InputNumber, Input, Modal } from 'antd';

import moment from 'moment';

import FontAwesome from 'FontAwesome';
import ModalControl from './ModalControl';
const createForm = Form.create;
const FormItem = Form.Item;

class SamplesSettingModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalPosition: null,
        };
    }

    render() {
        const { lang, visible, title, data, showContent } = this.props;
        const { getFieldDecorator } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 11 },
        };
        let sampleContent = '';
        if (showContent) {
            sampleContent = this.getSampleContent(data);
        }
        const dateFormat = 'YYYY-MM-DD HH:mm:ss';
        return (
            <div>
                {sampleContent}
                <ModalControl
                    isMove={true}
                    maskClosable={false}
                    visible={visible}
                    title={title}
                    onOk={this.handleOk.bind(this)}
                    onCancel={this.handleCancel.bind(this)}
                >
                    <div className="v-modal-body-padding">
                        <Form horizontal>
                            <FormItem {...formItemLayout} label={lang.startTime}>
                                {getFieldDecorator('timeFrom', { initialValue: data.timeFrom ? moment(data.timeFrom, dateFormat) : null })(
                                    <DatePicker showTime format={dateFormat} />,
                                )}
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.endTime}>
                                {getFieldDecorator('timeTo', { initialValue: data.timeTo ? moment(data.timeTo, dateFormat) : null })(
                                    <DatePicker showTime format={dateFormat} />,
                                )}
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.carBodyCode}>
                                {getFieldDecorator('codes', { initialValue: data.codes })(<Input type="text" placeholder={lang.carBodyCode} />)}
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.samplesCount}>
                                {lang.nearest}
                                {getFieldDecorator('limit', { initialValue: data.limit })(
                                    <InputNumber placeholder={lang.samplesCount} style={{ marginLeft: '5px', marginRight: '5px' }} />,
                                )}
                                {lang.samplesEnd}
                            </FormItem>
                        </Form>
                    </div>
                </ModalControl>
            </div>
        );
    }

    handleOk() {
        const { form, onShowModal, onQuery } = this.props;
        form.validateFields((errors, values) => {
            values.timeFrom = values.timeFrom ? values.timeFrom.format('YYYY-MM-DD HH:mm:ss') : values.timeFrom;
            values.timeTo = values.timeTo ? values.timeTo.format('YYYY-MM-DD HH:mm:ss') : values.timeTo;
            this.getSampleContent(values);
            if (onQuery) {
                onQuery(values);
            }
            if (onShowModal) {
                onShowModal(false);
            }
        });
    }

    handleCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }

    getSampleContent(values) {
        const { lang } = this.props;
        let sampleContent = '';
        if (values) {
            const liStyle = {
                display: 'block',
                height: '20px',
                lineHeight: '20px',
            };
            let timeFromContent = '',
                timeToContent = '',
                limitContent = '',
                codesContent = '';
            if (values.timeFrom) {
                timeFromContent = (
                    <li style={liStyle}>
                        {lang.measuringStartTime}：{values.timeFrom}
                    </li>
                );
            }
            if (values.timeTo) {
                timeToContent = (
                    <li style={liStyle}>
                        {lang.measuringEndTime}：{values.timeTo}
                    </li>
                );
            }
            if (values.limit) {
                limitContent = (
                    <li style={liStyle}>
                        {lang.nearest}
                        {lang.samplesCount}：{values.limit}
                    </li>
                );
            }
            if (values.codes) {
                codesContent = (
                    <li style={liStyle}>
                        {lang.carBodyCode}：{values.codes}
                    </li>
                );
            }
            sampleContent = (
                <ul>
                    {limitContent}
                    {codesContent}
                    {timeFromContent}
                    {timeToContent}
                </ul>
            );
        }
        return sampleContent;
    }
}
SamplesSettingModal = createForm()(SamplesSettingModal);
export default reduxUtility.connectComponent({
    component: SamplesSettingModal,
    stateProps: ['lang'],
    actionProps: [],
});
