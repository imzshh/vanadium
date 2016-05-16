/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,InputNumber,message,Modal,Table,Checkbox,DatePicker,TimePicker} from 'antd';
import {listSamples} from '../apis/sampleManagementApi';

const createForm = Form.create;
const FormItem = Form.Item;
const InputGroup = Input.Group;
const RangePicker = DatePicker.RangePicker;

class SampleManagementForm extends Component {

    render(){
        let {lang} = this.props;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 1 },
            wrapperCol: { span: 21,offset:1}
        };

        return(
            <Form form={this.props.form} horizontal onSubmit={this.handlerSubmit.bind(this)} style={{margin:'1em'}}>
                <Row type='flex' justify='start'>
                    <Col span='5'>
                        <FormItem {...formItemLayout} label={lang.from} inline>
                             <DatePicker showTime {...getFieldProps('startDate')} format="yyyy/MM/dd HH:mm:ss" disabled={!this.props.dateDisabled}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.goTo}>
                             <DatePicker showTime {...getFieldProps('endDate')} format="yyyy/MM/dd HH:mm:ss" disabled={!this.props.dateDisabled}/>
                        </FormItem>
                    </Col>
                    <Col span='5'>
                        <FormItem wrapperCol={{span: 16}}>
                            <Input type="text" {...getFieldProps('codes',{initialValue:''})} disabled={!this.props.carBodyCodeDisabled}/>
                        </FormItem>
                    </Col>
                    <Col span='5'>
                        <FormItem  labelCol={{span:2}} wrapperCol= {{span: 16}} label={lang.nearest}>
                            <Col span='10'>
                                <InputNumber {...getFieldProps('limit',{initialValue:50})} disabled={!this.props.sampleValueDisabled}/>
                            </Col>
                            <Col span='6'>
                                {lang.samplesEnd}
                            </Col>
                        </FormItem>
                    </Col>
                    <Col span='2'>
                        <Button type="primary" htmlType="submit">{lang.query}</Button>
                    </Col>
                </Row>
            </Form>
        )
    }

    handlerSubmit(event){
        event.preventDefault();
        this.props.form.validateFields((errors, values) => {
            this.handlerGetSamples(values);
        });
    }

    handlerGetSamples(obj){
        let options = {
            measuredAtFrom: obj.startDate,
            measuredAtTo: obj.endDate,
            limit: obj.limit,
            codes: obj.codes,
            pageNum: 1,
            pageSize: 50
        };
        this.props.onClick(options);
    }
}

SampleManagementForm = createForm()(SampleManagementForm);

class SampleManagementTable extends Component {
    render(){
        let {lang,sampleList} = this.props;
        let columns = [{
            title:lang.measuringTime,
            key:'measuringTime',
            dataIndex:'measuringTime',
            width:100
        },{
            title:lang.sampleCode,
            key:'code',
            dataIndex:'code',
            width:80
        },{
            title:lang.samplesType,
            key:'dataType',
            dataIndex:'dataType',
            width:90
        },{
            title:lang.weeklyCount,
            key:'weeklyCount',
            dataIndex:'weeklyCount',
            width:80
        },{
            title:lang.allMonitoringCount,
            key:'expectedPointsCount',
            dataIndex:'expectedPointsCount',
            width:80
        },{
            title:lang.actualMonitoringPointsCount,
            key:'measuredPointsCount',
            dataIndex:'measuredPointsCount',
            width:80
        }];
        sampleList.forEach((item) => {
            let arry = item.measuredAt.split('T');
            let timeArray = arry[1].split('.');
            let time = timeArray[0];
            item.measuringTime = arry[0] + ' ' + time;
            item.key = item.id;
        });

        return(
            <Row style={{width:'90em'}}>
                <Table dataSource={sampleList} onChange={this.handlerChange.bind(this)} useFixedHeader pagination={{ pageSize: 50 }} size='middle' columns={columns} bordered/>
            </Row>
        )
    }

    handlerChange(pagination, filters, sorter){
        console.log(pagination);
        console.log(filters);
        console.log(sorter);
    }
}

class SampleManagementPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            measuringDateChecked:false,
            carBodyCodeChecked:false,
            sampleChecked:true,
            partId:'',
            pageNum:1,
            pageSize:50,
            totalCount:'',
            sampleList:[]
        }
    }

    render(){
        let {lang} = this.props;

        return (
            <div className="" style={{marginTop:'1em'}}>
                <h2>{lang.sampleManagement}</h2>
                <Row type='flex' justify='start' style={{margin:'1em'}}>
                    <Col span='5'>
                        <label className="ant-checkbox-inline">
                            <Checkbox defaultChecked={this.state.measuringDateChecked} onChange={this.handlerMeasuringDateChange.bind(this)}/>{lang.measuringTime}
                        </label>
                    </Col>
                    <Col span='5'>
                        <label className="ant-checkbox-inline">
                            <Checkbox defaultChecked={this.state.carBodyCodeChecked} onChange={this.handlerCarBodyCodeChange.bind(this)}/>{lang.carBodyCode}
                        </label>
                    </Col>
                    <Col span='5'>
                        <label className="ant-checkbox-inline">
                            <Checkbox defaultChecked={this.state.sampleChecked} onChange={this.handlerSampleChange.bind(this)}/>{lang.sampleValue}
                        </label>
                    </Col>
                </Row>
                <SampleManagementForm lang={lang} dateDisabled={this.state.measuringDateChecked} sampleValueDisabled={this.state.sampleChecked}
                                      carBodyCodeDisabled={this.state.carBodyCodeChecked} onClick={this.handlerClick.bind(this)}/>
                <SampleManagementTable lang={lang} sampleList={this.state.sampleList}/>
            </div>
        )
    }

    componentWillReceiveProps(nextProps) {
        const {partCatalogCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {models, regions} = nextProps;
        let modelId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            const regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        console.log(modelId);
        this.setState({
            partId:modelId
        });
        const model = models.getById(modelId);
        const features = model.get('features');
    }

    handlerClick(options){
        let partId = this.state.partId;
        if(partId){
            options.partId = partId;
            listSamples(options).then(({response,body}) => {
                let obj = body.samples;
                this.setState({
                    pageNum:obj.pageNum,
                    pageSize:obj.pageSize,
                    totalCount:obj.totalCount,
                    sampleList:obj.list
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handlerMeasuringDateChange(e){
        this.setState({
            measuringDateChecked:e.target.checked
        });
    }

    handlerCarBodyCodeChange(e){
        this.setState({
            carBodyCodeChecked:e.target.checked
        });
    }

    handlerSampleChange(e){
        this.setState({
            sampleChecked:e.target.checked
        });
    }
}

export default reduxUtility.connectComponent({
    component: SampleManagementPage,
    stateProps: [
        'lang',
        'appState',
        'models',
        'regions'
    ],
    actionProps: [
        'setError'
    ]
});