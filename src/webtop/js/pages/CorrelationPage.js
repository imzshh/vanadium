/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CorrelationGrid from '../components/CorrelationGrid';
import * as correlationApi from '../apis/correlationApi';
import  QueryForm from  '../components/SampleQueryForm';
import  SamplesSettingModal from  '../components/SamplesSettingModal';
import * as typeUtility from '../utilities/typeUtility';

import {
    Row,
    Col,
    Card,
    Form,
    Input,
    DatePicker,
    Tree,
    Button,
    InputNumber,
    Radio,
    Table,
    Icon,
    Checkbox,
    Select,
    message,
    Modal
} from 'antd';
const RadioGroup = Radio.Group;
const createForm = Form.create;
const FormItem = Form.Item;

class CorrelationPage extends Component {

    constructor() {
        super();
        this.state = {
            SamplesSettingModal: createForm()(SamplesSettingModal),
            sampleFormData: null,
            correlationData: null,
            topNChecked: true,
            greatThanChecked: false,
            sampleVisible: false,
            isPositive: false,
            topN: 3,
            greatThan: 0.5,
            name: null,
            sampleContent: ''
        };
    }

    render() {
        const {lang} = this.props;
        const {sampleContent,SamplesSettingModal,sampleVisible} = this.state;

        const formItemLayout = {
            labelCol: { span: 4 },
            wrapperCol: { span: 14 ,offset:1}
        };

        return <div className='v-chart-container'>
            <div className='v-left-form'>
                <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                    <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                    {sampleContent}
                </Card>
                <Card>
                    <Form form={this.props.form} horizontal>
                        <FormItem {...formItemLayout} label={<span>{lang.amount}:</span>}>
                            <Checkbox checked={this.state.topNChecked}
                                      onChange={this.onTopNCheckChanged.bind(this)}>{lang.showBefore}</Checkbox>
                            <InputNumber value={this.state.topN} disabled={!this.state.topNChecked}
                                      onChange={this.onTopNChanged.bind(this)}/>个测点
                        </FormItem>
                        <FormItem {...formItemLayout} label=''>
                            <Checkbox checked={this.state.greatThanChecked}
                                      onChange={this.onGreatThanCheckChanged.bind(this)}>显示系数大于</Checkbox>
                            <InputNumber value={this.state.greatThan} step={0.1} disabled={!this.state.greatThanChecked}
                                      onChange={this.onGreatThanChanged.bind(this)}/>的测点
                        </FormItem>
                        <FormItem label={<span>{lang.correlation}:</span>} {...formItemLayout}>
                            <RadioGroup onChange={this.onPositiveChanged.bind(this)} value={this.state.isPositive}
                                        defaultValue={this.state.isPositive}>
                                <Radio key="true" value={true}>{lang.positiveCorrelation}</Radio>
                                <Radio key="false" value={false}>{lang.negativeCorrelation}</Radio>
                            </RadioGroup>
                        </FormItem>
                        <FormItem label={<span>{lang.pointName}:</span>} {...formItemLayout}>
                            <Input placeholder={lang.pointName} value={this.state.name}
                                   onChange={this.handleNameChanged.bind(this)}/>
                        </FormItem>
                    </Form>
                </Card>
                <div className='v-btn'>
                    <Button type="primary" onClick={this.handleQueryCorrelationData.bind(this)}>{lang.query}</Button>
                    <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                </div>

            </div>
            <div className='v-right-chart'>
                <CorrelationGrid correlationData={this.state.correlationData}></CorrelationGrid>
            </div>
        </div>
    }

    handleExportPdf() {
        let options = this._handleQuery();
        ExportAction('correlationReport', options);
    }

    onTopNCheckChanged(e) {
        if (e.target.checked) {
            this.setState({
                greatThanChecked: false,
                topNChecked: true
            });
        }
    }

    onGreatThanCheckChanged(e) {
        if (e.target.checked) {
            this.setState({
                topNChecked: false,
                greatThanChecked: true
            });
        }
    }

    handleNameChanged(value) {
        this.setState({
            name: value
        });
    }

    onTopNChanged(value) {
        this.setState({
            topN: value
        });
    }

    onGreatThanChanged(value) {
        this.setState({
            greatThan: value
        });
    }

    onPositiveChanged(e) {
        this.setState({
            isPositive: e.target.value
        });
    }


    handleDisplaySampleModal(visible){
        this.setState({
            sampleVisible: visible
        });
    }

    handleClick(){
        this.setState({
            sampleVisible: true,
            SamplesSettingModal: createForm()(SamplesSettingModal)
        });
    }

    getFormData(values){
        let sampleContent = '';
        if(values){
            let timeFrom = this.formatTime(values.timeFrom,'-');
            let timeTo = this.formatTime(values.timeTo,'-');
            values.timeFrom = timeFrom;
            values.timeTo = timeTo;
            sampleContent = '最近'+ values.limit + '个样本' + ',测量时间从'+ timeFrom + '到' + timeTo;
            if(!timeFrom || !timeTo){
                sampleContent = '最近'+ values.limit + '个样本';
            }
        }
        this.setState({
            sampleFormData: values,
            sampleContent: sampleContent
        });
    }

    formatTime(time,symbol){
        if(time) {
            let year = time.getFullYear();
            let month = time.getMonth() + 1 >= 10 ? time.getMonth() + 1 : '0' + (time.getMonth() + 1);
            let day = time.getDate() >= 10 ? time.getDate() : '0' + time.getDate();
            let hour = time.getHours() >= 10 ? time.getHours() : '0' + time.getHours();
            let minute = time.getMinutes() >= 10 ? time.getMinutes() : '0' + time.getMinutes();
            let second = time.getSeconds() >= 10 ? time.getSeconds() : '0' + time.getSeconds();
            if(symbol){
                return year + symbol + month + symbol + day + ' ' + hour + ':' + minute + ':' + second;
            }
            return year + '/' + month + '/' + day + ' ' + hour + ':' + minute + ':' + second;
        }
        return '';
    }

    handleQueryCorrelationData() {
        let options = this._handleQuery();
        correlationApi.getCorrelationData(options).then(({response, body}) => {
            this.setState({
                correlationData: body.correlationData
            });
        });
    }

    _handleQuery() {
        const {partId} = this.props.params;
        if(!partId || isNaN(parseInt(partId))){
            return;
        }
        const {sampleFormData,topN,isPositive,greatThan,name,topNChecked,greatThanChecked} = this.state;
        let topNum = 0,greatThanNum = 0;
        if(topNChecked){
            topNum = topN;
        }
        if(greatThanChecked){
            greatThanNum = greatThan;
        }
        let options = {
            partId: partId,
            limit: sampleFormData.limit,
            codes: sampleFormData.codes,
            measuredAtFrom: sampleFormData.timeFrom,
            measuredAtTo: sampleFormData.timeTo,
            topN: topNum,
            isPositive: isPositive,
            greatThan: greatThanNum,
            name: name
        };
        return options;
    }

    componentWillReceiveProps(nextProps) {
        this.handleQueryCorrelationData();
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
        'models',
        'features',
        'regions',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getModelDetailRequest',
    ]
});
