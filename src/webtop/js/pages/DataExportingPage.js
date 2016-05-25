/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,InputNumber,message,Modal,Table,Checkbox,DatePicker} from 'antd';
import {listQueryMeasuredValuesResult} from '../apis/dataExportingApi';
import SelectPointsForm from '../components/SelectPointsForm';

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
                        <Button htmlType='submit'>{lang.query}</Button>
                    </Col>
                </Row>
            </Form>
        )
    }

    handlerSubmit(event){
        event.preventDefault();
        this.props.form.validateFields((errors, values) => {
           this.props.onClick(values);
        });
    }
}
DataExportingForm = createForm()(DataExportingForm);

class DataExportingTable extends Component {
    render(){
        let {lang,samples,points,measuredValues} = this.props;
        let columns = [];
        if(samples&&samples.length){
            columns = [{
                title:lang.monitoringPoints,
                key:'name',
                dataIndex:'name',
                width: 100
            }];
            samples.forEach(item => {
                let obj = {
                    title:item.code,
                    key:item.id,
                    dataIndex:item.id,
                    width: 100
                };
                columns.push(obj);
            });
        }

        if(points){
            points.forEach(menu => {
                if(!menu.key){
                    menu.key = menu.id;
                }
                measuredValues.forEach(item => {
                    if(menu.key == item.pointId){
                        menu[item.sampleId] = '';
                        if(item.deviation){
                            menu[item.sampleId] = item.deviation
                        }
                    }
                });
            });
        }

        return(
            <Table dataSource={points} scroll={{x:300,y:300}} useFixedHeader pagination={false} size='middle' columns={columns} bordered/>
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
            pointsVisible: false,
            samples: [],
            points: [],
            measuredValues: [],
            partId:''
        }
    }

    render(){
        let {lang} = this.props;
        let {samples,points,measuredValues,pointsVisible} = this.state;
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
                    <Col>
                        <Button type="primary" onClick={this.handleSelectPointsClick.bind(this)}>{lang.pointSelect}</Button>
                        <SelectPointsForm lang={lang} pointsVisible={pointsVisible} onDisplay={this.handleDisplayModal.bind(this)} onSelectPoints={this.handlerPoints.bind(this)}/>
                    </Col>
                    <Col>
                        <Button>{lang.export}</Button>
                    </Col>
                </Row>
                <DataExportingForm lang={lang} dateDisabled={this.state.measuringDateChecked} sampleValueDisabled={this.state.sampleChecked}
                                   carBodyCodeDisabled={this.state.carBodyCodeChecked} onClick={this.handlerClick.bind(this)}/>
                <DataExportingTable lang={lang}  samples={samples} points={points} measuredValues={measuredValues}/>
            </div>
        )
    }

    componentWillReceiveProps(nextProps) {
        const {partCatalogCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {regions} = nextProps;
        let modelId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            const regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        this.setState({
            partId: modelId
        });
        let options = {
            measuredAtFrom: '',
            measuredAtTo: '',
            partId: modelId,
            codes: '',
            limit: 50
        };
        listQueryMeasuredValuesResult(options).then(({response,body}) => {
            let result = body.queryMeasuredValuesResult;
            this.setState({
                samples: result.samples,
                points: result.points,
                measuredValues: result.measuredValues
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handlerPoints(keys){
        this.setState({
            points:keys
        });
    }

    handleSelectPointsClick(){
        this.setState({
            pointsVisible: true
        });
    }

    handleDisplayModal(visible){
        this.setState({
            pointsVisible:visible
        });
    }

    handlerClick(options){
        let partId = this.state.partId;
        options.partId = partId;
        listQueryMeasuredValuesResult(options).then(({response,body}) => {
            let result = body.queryMeasuredValuesResult;
            this.setState({
                samples: result.samples,
                points: result.points,
                measuredValues: result.measuredValues
            });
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