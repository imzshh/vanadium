/**
 * Created by benyue.liu on 2017/7/12.
 */
import React, { Component } from 'react';
import moment from 'moment';
import DateTime from '../utilities/DateTime';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import LoadingControl from 'LoadingControl';
import { Button, Form, message, Input, DatePicker } from 'antd';
const createForm = Form.create;
const FormItem = Form.Item;

import * as cyclesApi from '../apis/cyclesApi';

class SampleItem extends Component {
    constructor(props) {
        super(props);
        const { metric } = props;
        this.state = {
            actual: (metric && metric.actual) || null,
        };
    }

    render() {
        const { metric, index } = this.props;
        const { actual } = this.state;
        const { dimension } = metric || {};
        if (!dimension) {
            return null;
        }
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 15 },
        };
        const labelName = `${dimension.code}`;
        const fieldName = `dimensionId_${dimension.id}`;
        const tolerances = dimension.tolerances;
        let ut = 1,
            lt = -1,
            us = 1.5,
            ls = -1.5,
            ur = 2,
            lr = -2;
        tolerances &&
            tolerances.forEach((tolerance) => {
                switch (tolerance.code) {
                    case 'RejectLower':
                        lr = tolerance.value;
                        break;
                    case 'RejectUpper':
                        ur = tolerance.value;
                        break;
                    case 'SpecLower':
                        ls = tolerance.value;
                        break;
                    case 'SpecUpper':
                        us = tolerance.value;
                        break;
                    case 'TrendLower':
                        lt = tolerance.value;
                        break;
                    case 'TrendUpper':
                        ut = tolerance.value;
                        break;
                }
            });
        let deviation = null;
        const nominal = metric.nominal;
        if (actual != null && nominal != null) {
            deviation = objectUtility.toFixed(actual - nominal, 2);
        }
        let color = webtopUtility.getGreenColor();
        if (deviation != null) {
            if ((deviation >= us && deviation < ur) || (deviation <= ls && deviation > lr)) {
                color = webtopUtility.getYellowColor();
            } else if (deviation >= ur || deviation <= lr) {
                color = webtopUtility.getRedColor();
            }
        }

        return (
            <FormItem {...formItemLayout} label={labelName} key={dimension.id}>
                <Input
                    type="number"
                    name={fieldName}
                    step="0.01"
                    style={{ width: 100 }}
                    value={actual}
                    onChange={this.handleChangeCycleActual.bind(this)}
                    onKeyDown={(e) => this.handleEnter(e, index)}
                />
                <span className="v-record-sample-span deviation" style={{ color: color }}>
                    {deviation}
                </span>
                <span className="v-record-sample-span">{nominal}</span>
            </FormItem>
        );
    }

    handleEnter(e, index) {
        e = e || window.event;
        if (e.keyCode === 13) {
            const { onEnter } = this.props;
            onEnter && onEnter(index);
        }
    }

    handleChangeCycleActual(e) {
        this.setState({
            actual: e.target.value,
        });
    }

    shouldComponentUpdate(nextProps, nextState) {
        return this.props.metric != nextProps.metric || this.state.actual != nextState.actual;
    }
}

class EditSamplePage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            sampleCode: '',
            startDate: null,
            isLoading: false,
            metrics: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { getFieldDecorator } = this.props.form;
        const { sampleCode, startDate, metrics, isLoading } = this.state;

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
        const startDateFormat = 'YYYY-MM-DD HH:mm:ss';

        if (isLoading) {
            return (
                <div style={wrapStyle}>
                    <LoadingControl isLoading={isLoading} />
                </div>
            );
        }

        return (
            <div style={wrapStyle} ref="metrics">
                <Form ref="form">
                    <FormItem {...formItemLayout} label={lang.measuringTime} required>
                        {getFieldDecorator('startDate', { initialValue: startDate ? moment(startDate, startDateFormat) : null })(
                            <DatePicker showTime format={startDateFormat} style={{ width: 200 }} onOk={this.handleNextInputFocus.bind(this)} />,
                        )}
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.sampleCode} style={{ paddingBottom: '15px' }}>
                        {getFieldDecorator('sampleCode', { initialValue: sampleCode })(
                            <Input type="text" style={{ width: 200 }} onKeyDown={this.handleListenEnter.bind(this)} />,
                        )}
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
                    {metrics &&
                        metrics.map((metric, index) => {
                            return (
                                <SampleItem metric={metric} key={metric.dimensionId} index={index} onEnter={this.handleDimensionInputListerEnter.bind(this)} />
                            );
                        })}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getSampleDetailBySampleId();
        this.$inputs = this.refs.metrics.querySelectorAll('input');
    }

    componentDidUpdate(nextProps) {
        if (nextProps.params.sampleId != this.props.params.sampleId) {
            this.getSampleDetailBySampleId();
        }
        this.$inputs = this.refs.metrics.querySelectorAll('input');
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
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
        const { partId, sampleId } = this.props.params;
        const { lang } = this.props;
        if (!partId) {
            return;
        }
        let metrics = [];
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
        values.cycle.id = sampleId;
        this.props.sampleRecodingRequest(values, (error) => {
            if (this.isMountedFlag) {
                if (error) {
                    message.error(error.message);
                    return;
                }
                this.props.clearError();
                message.success(lang.editSuccessfully);
                callback();
            }
        });
    }

    getSampleDetailBySampleId() {
        this.setState(
            {
                isLoadingSamples: true,
            },
            () => {
                const { setError } = this.props;
                const { sampleId } = this.props.params;
                cyclesApi
                    .getCycleDetail(sampleId)
                    .then(({ response, body }) => {
                        if (this.isMountedFlag) {
                            const { code, createdAt, metrics } = body.cycle;
                            const startDate = createdAt ? DateTime.parse(createdAt).toString() : null;
                            this.setState({
                                sampleCode: code,
                                metrics: metrics,
                                startDate: startDate,
                                isLoadingSamples: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoadingSamples: false,
                            });
                            setError(err);
                        }
                    });
            },
        );
    }
}

EditSamplePage = createForm()(EditSamplePage);

export default reduxUtility.connectComponent({
    component: EditSamplePage,
    stateProps: ['lang', 'parts'],
    actionProps: ['clearError', 'setError', 'getModelDetailRequest', 'sampleRecodingRequest'],
});
