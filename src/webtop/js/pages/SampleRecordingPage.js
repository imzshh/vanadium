/**
 * Created by xingxing.wu on 2016/7/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {
    Button,
    Col,
    Form,
    message,
    Input,
    Row,
    DatePicker,
    Spin
} from 'antd';

const createForm = Form.create;
const FormItem = Form.Item;

class SampleRecordingForm extends Component {
    render() {
        const {lang} = this.props;
        const {getFieldProps, getFieldError, isFieldValidating} = this.props.form;
        const formItemLayout = {
            labelCol: {span: 6},
            wrapperCol: {span: 15, offset:1}
        };
        const btnStyle = {
            position: 'absolute',
            top: 0,
            right: 0
        };

        return (
            <Form ref="form" form={this.props.form} onSubmit={this.handleFormSubmit.bind(this)}>
                <FormItem {...formItemLayout} label={lang.measuringTime}  >
                    <DatePicker showTime {...getFieldProps('startDate')} format="yyyy-MM-dd HH:mm:ss" required />
                </FormItem>
                <FormItem {...formItemLayout} label="样本编号" style={{ paddingBottom: '15px' }}>
                   <Input type="text" {...getFieldProps('sampleCode')} required style={{ width: 200 }} />
                </FormItem>
                <div style={btnStyle}>
                    <Button type="primary" htmlType="submit">{lang.ok}</Button>
                </div>
            </Form>
        )
    }

    handleFormSubmit(event) {
        event.preventDefault();
        var curForm = event.target;
        this.props.form.validateFields((errors, values) => {
            if (! values.startDate) {
                message.error('请选择日期');
                return false;
            }
            
            let submitValue = {
                cycle: {
                    startedAt: DateTime.format(values.startDate, 'yyyy-MM-dd HH:mm:ss'),
                    code: values.sampleCode
                }
            };
            this.props.onSubmit(submitValue, () => {
                this.props.form.resetFields();
            });
        });
    }
}

SampleRecordingForm = createForm()(SampleRecordingForm);

class SampleRecordingPage extends Component {
    render() {
        const {lang, models, params} = this.props;
        const wrapStyle = {
            maxWidth: '720px',
            height: '100%',
            margin: '20px auto',
            position: 'relative'
        };
        const msgStyle = {
            fontSize: '14px',
            textAlign: 'center',
            marginTop: '40px',
            color: '#999'
        };
        const dimensionsWrap = {
            maxHeight: '70%',
            width: '100%',
            overflow: 'auto'
        };
        const formItemLayout = {
            labelCol: {span: 6},
            wrapperCol: {span: 15, offset:1}
        };
        if(! params.partId || isNaN(parseInt(params.partId))){
            return null;
        }
        const model = models.getById(params.partId);
        if (! model) {
            return null;
        }
        const features = model.get('features');
        if (! features) {
            return (
                <div style={msgStyle}>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        let featuresFormItems = [];
        features.forEach(feature => {
            const labelName = `${feature.get('code')}[${feature.getIn(['dimensions', 0, 'code'])}]`;
            const fieldName = `dimensionId_${feature.get('id')}`;
            featuresFormItems.push(
                <FormItem {...formItemLayout} label={labelName} key={feature.get('id')} >
                    <Input type="number" name={fieldName} step="0.01" style={{ width: 200 }} />
                </FormItem>
            );
        });
        return (
            <div style={wrapStyle}>
                <SampleRecordingForm lang={lang} onSubmit={this.handleFormSubmit.bind(this)}/>
                <div style={dimensionsWrap} ref="dimensions">
                    {featuresFormItems}
                </div>
            </div>
        )
    }

    componentWillMount () {
        this.checkAndGetFeatures(this.props);
    }

    componentWillReceiveProps(nextProps) {
        this.checkAndGetFeatures(nextProps);
    }

    checkAndGetFeatures (props) {
        const {partId} = props.params;
        if(!partId || isNaN(parseInt(partId))){
            return;
        }
        const {models} = props;
        const model = models.getById(partId);
        if(!model){
            return;
        }
        const features = model.get('features');
        if (!features) {
            props.getModelDetailRequest({modelId:partId});
        }
    } 

    handleFormSubmit (values, callback) {
        const {partId} = this.props.params;
        const {models} = this.props;
        if(! partId || isNaN(parseInt(partId))){
            return;
        }
        let metrics = []
        var dimensionWrap = this.refs.dimensions;
        dimensionWrap.querySelectorAll('input').forEach((d) => {
            if (d.value.trim() != '') {
                metrics.push({
                    dimensionId: parseInt(d.name.substr(12)),
                    actual: parseFloat(d.value.trim())
                })
            }
        });
        if (metrics.length === 0) {
            message.error('请输入至少一个测点值');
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
            message.success('测点数据保存成功');
            callback();
            dimensionWrap.querySelectorAll('input').forEach((d) => {
                d.value = '';
            });
        });
    }
}

export default reduxUtility.connectComponent({
    component: SampleRecordingPage,
    stateProps: [
        'lang',
        'models'
    ],
    actionProps: [
        'clearError',
        'getModelDetailRequest',
        'sampleRecodingRequest'
    ]
});
