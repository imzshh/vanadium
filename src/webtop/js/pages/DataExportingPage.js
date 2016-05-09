/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,message,Modal,Table,Checkbox,DatePicker,TimePicker} from 'antd';

const createForm = Form.create;
const FormItem = Form.Item;

class DataExportingForm extends Component {

    render(){
        let {lang} = this.props;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 1 },
            wrapperCol: { span: 21,offset:1}
        };

        let dateFromValue = getFieldProps('dateFromValue',{
            initialValue:''
        });
        let timeFromValue = getFieldProps('timeFromValue',{
            initialValue:''
        });
        let dateGoToValue = getFieldProps('dateGoToValue',{
            initialValue:''
        });
        let timeGoToValue = getFieldProps('timeGoToValue',{
            initialValue:''
        });
        let carBodyCodeValue = getFieldProps('carBodyCodeValue',{
            initialValue:''
        });
        let sampleValue = getFieldProps('sampleValue',{
            initialValue:50
        });

        return(
            <Form form={this.props.form} horizontal onSubmit={this.handlerSubmit.bind(this)} style={{margin:'1em'}}>
                <Row type='flex' justify='start'>
                    <Col span='5'>
                        <FormItem {...formItemLayout} label={lang.from} inline>
                            <Col span='10'>
                                <DatePicker type="text" placeholder='' {...dateFromValue} disabled={!this.props.dateDisabled}/>
                            </Col>
                            <Col span='1'>
                                <p className="ant-form-split">-</p>
                            </Col>
                            <Col span='10'>
                                <TimePicker type="text" size="large" placeholder='' {...timeFromValue} disabled={!this.props.dateDisabled}/>
                            </Col>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.goTo}>
                            <Col span='10'>
                                <DatePicker type="text" placeholder='' {...dateGoToValue} disabled={!this.props.dateDisabled}/>
                            </Col>
                            <Col span='1'>
                                <p className="ant-form-split">-</p>
                            </Col>
                            <Col span='10'>
                                <TimePicker type="text" size="large" placeholder='' {...timeGoToValue} disabled={!this.props.dateDisabled}/>
                            </Col>
                        </FormItem>
                    </Col>
                    <Col span='5'>
                        <FormItem wrapperCol={{span: 16}}>
                            <Input type="text" {...carBodyCodeValue} disabled={!this.props.carBodyCodeDisabled}/>
                        </FormItem>
                    </Col>
                    <Col span='5'>
                        <FormItem  labelCol={{span:2}} wrapperCol= {{span: 16}} label={lang.nearest}>
                            <Col span='10'>
                                <Input type="number" {...sampleValue} disabled={!this.props.sampleValueDisabled}/>
                            </Col>
                            <Col span='4'>
                                {lang.samplesEnd}
                            </Col>
                        </FormItem>
                    </Col>
                    <Col>
                        <Button type="primary">{lang.pointSelect}</Button>
                    </Col>
                    <Col offset='1'>
                        <Button type="primary" htmlType="submit" >{lang.query}</Button>
                    </Col>
                    <Col offset='1'>
                        <Button type="primary" style={{width:'2m'}}>{lang.export}</Button>
                    </Col>
                </Row>
            </Form>
        )
    }

    handlerSubmit(event){
        event.preventDefault();
        this.props.form.validateFields((errors, values) => {
            console.log(values);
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

    handlerFooter(g){

    }
}

class DataExportingPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            measuringDateChecked:false,
            carBodyCodeChecked:false,
            sampleChecked:true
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
                                      carBodyCodeDisabled={this.state.carBodyCodeChecked}/>
                <DataExportingTable lang={lang} />
            </div>
        )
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
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});