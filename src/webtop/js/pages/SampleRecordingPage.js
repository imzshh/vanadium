/**
 * Created by xingxing.wu on 2016/7/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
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
        const {getFieldDecorator} = this.props.form;
        const formItemLayout = {
            labelCol: {span: 7},
            wrapperCol: {span: 15}
        };
        const btnStyle = {
            position: 'absolute',
            top: 0,
            right: 0
        };

        return (
            <Form ref="form" onSubmit={this.handleFormSubmit.bind(this)}>
                <FormItem {...formItemLayout} label={lang.measuringTime} required>
                    {getFieldDecorator('startDate')(
                        <DatePicker showTime format="YYYY-MM-DD HH:mm:ss" />
                    )}
                </FormItem>
                <FormItem {...formItemLayout} label={lang.sampleCode} style={{ paddingBottom: '15px' }}>
                    {getFieldDecorator('sampleCode')(<Input type="text" style={{ width: 200 }} />)}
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
                const {lang} = this.props;
                message.error(lang.pleaseSelectDate);
                return false;
            }
            
            let submitValue = {
                cycle: {
                    startedAt: values.startDate.format('YYYY-MM-DD HH:mm:ss'),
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

class SampleItem extends Component {

    constructor(props){
        super(props);
        this.state = {
            actual: null
        };
    }

    render(){
        const {feature} = this.props;
        const {actual} = this.state;
        if(!feature){
            return null;
        }
        const formItemLayout = {
            labelCol: {span: 7},
            wrapperCol: {span: 15}
        };
        const labelName = `${feature.get('code')}`;
        const fieldName = `dimensionId_${feature.get('id')}`;
        const tolerances = feature.get('tolerances');
        let ut = 1,lt = -1,us = 1.5,ls = -1.5,ur = 2,lr = -2;
        tolerances && tolerances.forEach(tolerance => {
            switch (tolerance.code){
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
        const nominal = feature.get('nominal');
        if((actual || actual === 0) && (nominal || nominal === 0)){
            deviation = (actual - nominal).toFixed(2);
        }
        let color = webtopUtility.getGreenColor();
        if(deviation || deviation === 0){
            if((deviation >= us && deviation < ur) || (deviation <= ls && deviation > lr)){
                color = webtopUtility.getYellowColor();
            }else if (deviation >= ur || deviation <= lr){
                color = webtopUtility.getRedColor();
            }
        }
        return (
            <FormItem {...formItemLayout} label={labelName} key={feature.get('id')} >
                <Input type="number" name={fieldName} step="0.01" style={{ width: 100 }}
                       onChange={this.handleChangeCycleActual.bind(this)}/>
                <span className="v-record-sample-span" style={{color: color}}>{deviation}</span>
                <span className="v-record-sample-span">{nominal}</span>
            </FormItem>
        );
    }

    handleChangeCycleActual(e){
        this.setState({
            actual: e.target.value
        });
    }

    shouldComponentUpdate(nextProps,nextState){
        return this.props.feature != nextProps.feature ||
                this.state.actual != nextState.actual;
    }
}

class SampleRecordingPage extends Component {
    render() {
        const {lang, parts, params} = this.props;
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
            labelCol: {span: 7},
            wrapperCol: {span: 15}
        };
        if(!params.partId){
            return null;
        }
        const model = parts.getById(params.partId);
        if (! model) {
            return null;
        }
        const dimensions = model.get('dimensions');
        if (! dimensions) {
            return (
                <div style={msgStyle}>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        let featuresFormItems = [];
        dimensions.forEach(feature => {
            if(feature.get('formula')){
                return;
            }
            featuresFormItems.push(
                <SampleItem feature={feature} key={feature.get('id')}/>
            );
        });
        return (
            <div style={wrapStyle}>
                <SampleRecordingForm lang={lang} onSubmit={this.handleFormSubmit.bind(this)}/>
                <div style={dimensionsWrap} ref="dimensions">
                    <FormItem {...formItemLayout} label={lang.monitoringName} key='dimensionName' >
                        <span className="v-record-sample-span" >{lang.actual}</span>
                        <span className="v-record-sample-span">{lang.deviation}</span>
                        <span className="v-record-sample-span">{lang.nominal}</span>
                    </FormItem>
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
        if(!partId){
            return;
        }
        const {parts} = props;
        const model = parts.getById(partId);
        if(!model){
            return;
        }
        const dimensions = model.get('dimensions');
        if (!dimensions) {
            props.getModelDetailRequest({modelId:partId});
        }
    } 

    handleFormSubmit (values, callback) {
        const {partId} = this.props.params;
        const {parts,lang} = this.props;
        if(!partId){
            return;
        }
        let metrics = [];
        var dimensionWrap = this.refs.dimensions;
        dimensionWrap.querySelectorAll('input').forEach((d) => {
            metrics.push({
                dimensionId: parseInt(d.name.substr(12)),
                actual: d.value || d.value === 0 ? parseFloat(d.value.trim()) : d.value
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
        'parts'
    ],
    actionProps: [
        'clearError',
        'getModelDetailRequest',
        'sampleRecodingRequest'
    ]
});
