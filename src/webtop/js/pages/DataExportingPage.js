/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,InputNumber,message,Modal,Table,Checkbox,DatePicker} from 'antd';
import {listQueryMeasuredValuesResult} from '../apis/dataExportingApi';

const createForm = Form.create;
const FormItem = Form.Item;

//class PointSelectForm extends Component {
//    render(){
//        return(
//
//        )
//    }
//}

class DataExportingForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            Visible:false
        }
    }

    render(){
        let {lang} = this.props;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 1 },
            wrapperCol: { span: 21,offset:1}
        };
        let columns = [{
            title:lang.pointName,
            dataIndex:'name'
        }];
        const rowSelection = {
            onChange(selectedRowKeys, selectedRows) {
                console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
            },
            onSelect(record, selected, selectedRows) {
                console.log(record, selected, selectedRows);
            },
            onSelectAll(selected, selectedRows, changeRows) {
                console.log(selected, selectedRows, changeRows);
            }
        };

        return(
            <Form form={this.props.form} horizontal onSubmit={this.handlerSubmit.bind(this)} style={{margin:'1em'}}>
                <Row type='flex' justify='start'>
                    <Col span='5'>
                        <FormItem {...formItemLayout} label={lang.from} inline>
                            <DatePicker showTime {...getFieldProps('measuredAtFrom')} format="yyyy-MM-dd HH:mm:ss" disabled={!this.props.dateDisabled}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.goTo}>
                            <DatePicker showTime {...getFieldProps('measuredAtTo')} format="yyyy-MM-dd HH:mm:ss" disabled={!this.props.dateDisabled}/>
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
                            <Col span='4'>
                                {lang.samplesEnd}
                            </Col>
                        </FormItem>
                    </Col>
                    <Col>
                        <Button type="primary" onClick={this.handlerClick.bind(this)}>{lang.pointSelect}</Button>
                    </Col>
                    <Col offset='1'>
                        <Button type="primary" htmlType="submit" >{lang.query}</Button>
                    </Col>
                    <Col offset='1'>
                        <Button type="primary" style={{width:'2m'}}>{lang.export}</Button>
                    </Col>
                </Row>

                <Modal title={lang.pointSelect} visible={this.state.Visible}
                       onOk={this.handlerOk.bind(this)} onCancel={this.handlerCancel.bind(this)}>
                    <Row type='flex' justify='start'>
                        <Col span='3'>{lang.allPoints}</Col>
                        <Col span='3'>{lang.pointRegions}</Col>
                        <Col span='3'>{lang.query}<input /></Col>
                    </Row>
                    <Table rowSelection={rowSelection} columns={columns} dataSource={[]}/>
                </Modal>
            </Form>
        )
    }

    handlerSubmit(event){
        event.preventDefault();
        this.props.form.validateFields((errors, values) => {
           this.props.onClick(values);
        });
    }

    handlerClick(){
        this.setState({
            Visible:true
        });
    }

    handlerOk(){
        this.setState({
            Visible:false
        });
    }

    handlerCancel(){
        this.setState({
            Visible:false
        });
    }
}
DataExportingForm = createForm()(DataExportingForm);

class DataExportingTable extends Component {
    render(){
        let {lang} = this.props;
        let columns = [{
            title:lang.monitoringPoints,
            key:'monitoringPoints',
            dataIndex:'monitoringPoints'
        },{
            title:'123456',
            key:'123456',
            dataIndex:'123456'
        },{
            title:'223456',
            key:'223456',
            dataIndex:'223456'
        },{
            title:'323456',
            key:'323456',
            dataIndex:'323456'
        },{
            title:'6234284',
            key:'6234284',
            dataIndex:'6234284'
        },{
            title:'232834029',
            key:'232834029',
            dataIndex:'232834029'
        }];

        let dataSource = [{
            key:'1',
            monitoringPoints:'qwqwq',
            123456:'123423',
            223456:'qweqfff',
            323456:'kkjdjd',
            6234284:'lsldks',
            232834029:'jiaska'
        },{
            key:'2',
            monitoringPoints:'qwqwq',
            123456:'123423',
            223456:'qweqfff',
            323456:'kkjdjd',
            6234284:'lsldks',
            232834029:'qweqwe'
        }];

        return(
            <Row style={{width:'90em'}}>
                <Table dataSource={dataSource} pagination={false} size='middle' width='80em' columns={columns} bordered/>
            </Row>
        )
    }
}

class DataExportingPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            measuringDateChecked:false,
            carBodyCodeChecked:false,
            sampleChecked:true,
            partId:'',
            resultList:[]
        }
    }

    render(){
        let {lang} = this.props;

        return (
            <div className="" style={{marginTop:'1em'}}>
                <h2>{lang.dataExporting}</h2>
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
                <DataExportingForm lang={lang} dateDisabled={this.state.measuringDateChecked} sampleValueDisabled={this.state.sampleChecked}
                                      carBodyCodeDisabled={this.state.carBodyCodeChecked} onClick={this.handlerClick.bind(this)}/>
                <DataExportingTable lang={lang} resultList={this.state.resultList}/>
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
        this.setState({
            partId:modelId
        });
    }

    handlerClick(options){
        let partId = this.state.partId;
        options.partId = partId;
        listQueryMeasuredValuesResult(options).then(({response,body}) => {
            console.log(body.queryMeasuredValuesResult);
            //this.setState({
            //    resultList:body.queryMeasuredValuesResult.list
            //});
        }).catch(err => {
            this.props.setError(err);
        });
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
    component: DataExportingPage,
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