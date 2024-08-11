/**
 * Created by xingxing.wu on 2016/7/6.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import SampleRecordingList from '../components/SampleRecordingList';
import { Button, Col, Form, message, Input, Row, DatePicker, Spin } from 'antd';
const createForm = Form.create;
const FormItem = Form.Item;

class SampleRecordingPage extends Component {
    render() {
        const { lang, appState, parts, params, plants } = this.props;

        const { partId } = this.props.params;
        const part = partId && parts.getById(partId);
        const canAddCycle = part && webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'cycle', 'add');
        if (!canAddCycle) {
            return <div>No permission</div>;
        }

        const { getFieldDecorator } = this.props.form;
        const btnStyle = {
            position: 'absolute',
            top: 0,
            right: 0,
        };
        const wrapStyle = {
            maxWidth: '720px',
            height: '100%',
            margin: '20px auto',
            position: 'relative',
        };
        const dimensionsWrap = {
            maxHeight: '70%',
            width: '100%',
            overflow: 'auto',
        };
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 15 },
        };
        const model = params.partId && parts.getById(params.partId);
        const dimensions = model && model.get('dimensions');

        return (
            <div style={wrapStyle} ref="dimensions">
                <Form ref="form">
                    <FormItem {...formItemLayout} label={lang.measuringTime} required>
                        {getFieldDecorator('startDate')(
                            <DatePicker showTime format="YYYY-MM-DD HH:mm:ss" style={{ width: 200 }} onOk={this.handleNextInputFocus.bind(this)} />,
                        )}
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.sampleCode} style={{ paddingBottom: '15px' }}>
                        {getFieldDecorator('sampleCode')(<Input type="text" style={{ width: 200 }} onKeyDown={this.handleListenEnter.bind(this)} />)}
                    </FormItem>
                    <div style={btnStyle}>
                        <Button type="primary" onClick={this.handleFormSubmit.bind(this)}>
                            {lang.ok}
                        </Button>
                    </div>
                </Form>
                <div style={dimensionsWrap}>
                    <FormItem {...formItemLayout} label={lang.monitoringName} key="dimensionName">
                        <span className="v-record-sample-span">{lang.actual}</span>
                        <span className="v-record-sample-span">{lang.deviation}</span>
                        <span className="v-record-sample-span">{lang.nominal}</span>
                    </FormItem>
                    <SampleRecordingList dimensions={dimensions} onEnter={this.handleDimensionInputListerEnter.bind(this)} />
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.checkAndGetFeatures();
        this.$inputs = this.refs.dimensions.querySelectorAll('input');
    }

    componentDidUpdate(nextProps) {
        this.checkAndGetFeatures();
        this.$inputs = this.refs.dimensions.querySelectorAll('input');
    }

    handleFormSubmit(event) {
        event.preventDefault();
        var curForm = event.target;
        this.props.form.validateFields((errors, values) => {
            if (!values.startDate) {
                const { lang } = this.props;
                message.error(lang.pleaseSelectDate);
                return false;
            }

            let submitValue = {
                cycle: {
                    startedAt: values.startDate.format('YYYY-MM-DD HH:mm:ss'),
                    code: values.sampleCode,
                },
            };
            this.submitForm(submitValue, () => {
                this.props.form.resetFields();
            });
        });
    }

    checkAndGetFeatures(props) {
        const { parts, params, getModelDetailRequest } = props || this.props;
        const { partId } = params || {};
        if (!partId) {
            return;
        }
        const model = parts.getById(partId);
        if (!model) {
            return;
        }
        const dimensions = model.get('dimensions');
        if (!dimensions) {
            getModelDetailRequest && getModelDetailRequest({ modelId: partId });
        }
    }

    handleNextInputFocus() {
        const $inputs = this.$inputs;
        $inputs && $inputs[1].focus();
    }

    handleListenEnter(e) {
        if (e.keyCode === 13) {
            const $inputs = this.$inputs;
            $inputs && $inputs[2].focus();
        }
    }

    handleDimensionInputListerEnter(index) {
        const $inputs = this.$inputs;
        if ($inputs) {
            Array.prototype.forEach.call($inputs, (item, i) => {
                if (index + 2 == i && i < $inputs.length - 1) {
                    $inputs[i + 1].focus();
                }
            });
        }
    }

    submitForm(values, callback) {
        const { partId } = this.props.params;
        const { parts, lang } = this.props;
        if (!partId) {
            return;
        }
        let metrics = [];
        var dimensionWrap = this.refs.dimensions;
        const $inputs = this.$inputs;
        if (!$inputs) {
            return;
        }
        Array.prototype.forEach.call($inputs, (d, index) => {
            if (index <= 1) {
                return;
            }
            metrics.push({
                dimensionId: parseInt(d.name.substr(12)),
                actual: d.value || d.value === 0 ? parseFloat(d.value.trim()) : d.value,
            });
        });
        if (metrics.length === 0) {
            message.error(lang.pleaseInputAtLeastOneDimensionValue);
            return false;
        }
        values.cycle.metrics = metrics;
        values.cycle.modelId = partId;
        this.props.sampleRecodingRequest(values, (error) => {
            if (error) {
                message.error(error.message);
                return;
            }
            this.props.clearError();
            message.success(lang.saveSuccess);
            callback();
            const $deviation = dimensionWrap.querySelectorAll('.deviation');
            Array.prototype.forEach.call($deviation, (c) => {
                c.innerHTML = '';
            });
            Array.prototype.forEach.call($inputs, (d) => {
                d.value = '';
            });
        });
    }
}

SampleRecordingPage = createForm()(SampleRecordingPage);

export default reduxUtility.connectComponent({
    component: SampleRecordingPage,
    stateProps: ['lang', 'parts', 'appState', 'plants'],
    actionProps: ['clearError', 'getModelDetailRequest', 'sampleRecodingRequest'],
});
