/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CorrelationGrid from '../components/CorrelationGrid';
import * as correlationApi from '../apis/correlationApi';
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
const FormItem = Form.Item;

class CorrelationOrderPage extends Component {

    constructor() {
        super();
        this.state = {
            sampleFormData: null,
            correlationData: null,
            topNChecked: true,
            greatThanChecked: false,
            sampleVisible: false,
            isPositive: false,
            topN: 3,
            greatThan: 0.5,
            name: null
        };
    }

    render() {
        const {lang} = this.props;
        const {sampleVisible} = this.state;

        const formItemLayout = {
            labelCol: { span: 4 },
            wrapperCol: { span: 14 ,offset:1}
        };

        return <div className='v-chart-container'>
            <div className='v-left-form'>
                <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                    <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                </Card>
                <Card>
                    <Form form={this.props.form} horizontal>
                        <FormItem {...formItemLayout} label={lang.amount}>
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
                        <FormItem label={lang.correlation} {...formItemLayout}>
                            <RadioGroup onChange={this.onPositiveChanged.bind(this)} value={this.state.isPositive}>
                                <Radio key="true" value={true}>{lang.positiveCorrelation}</Radio>
                                <Radio key="false" value={false}>{lang.negativeCorrelation}</Radio>
                            </RadioGroup>
                        </FormItem>
                        <FormItem label={lang.pointName} {...formItemLayout}>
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

    componentWillReceiveProps(nextProps) {
        this.handleQueryCorrelationData();
    }

    componentWillUpdate(nextProps){
        if(nextProps.params.partId != this.props.params.partId){
            this.handleQueryCorrelationData();
        }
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
            sampleVisible: true
        });
    }

    getFormData(values){
        this.setState({
            sampleFormData: values
        });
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
        const {sampleFormData,topN,isPositive,greatThan,name,topNChecked,greatThanChecked} = this.state;
        if(!partId || isNaN(parseInt(partId)) || !sampleFormData){
            return;
        }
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
}

export default reduxUtility.connectComponent({
    component: CorrelationOrderPage,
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
