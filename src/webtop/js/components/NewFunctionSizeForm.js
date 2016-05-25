/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,InputNumber,Select,Collapse,message,Modal} from 'antd';
import {addMonitoring} from '../apis/monitoringManagementApi';
import RegionManagementForm from '../components/RegionManagementForm';
import MathTypeForm from '../components/MathTypeForm';

const createForm = Form.create;
const FormItem = Form.Item;
const Option = Select.Option;
const Panel = Collapse.Panel;

class NewFunctionSizeForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            mathTypeVisible: false,
            formula: {}
        };
    }

    render(){
        let {lang} = this.props;
        let {mathTypeVisible,formula} = this.state;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 16,offset:1 }
        };
        const formNumLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 10,offset:1 }
        };
        let cpkLower = getFieldProps('CpkLower',{
            initialValue:''
        });
        let cpkUpper = getFieldProps('CpkUpper',{
            initialValue:''
        });
        let cpLower = getFieldProps('CpLower',{
            initialValue:''
        });
        let cpUpper = getFieldProps('CpUpper',{
            initialValue:''
        });
        let description = getFieldProps('description',{
            initialValue:''
        });
        let formulaValue = getFieldProps('formulaValue',{
            initialValue: formula.equation
        });
        let name = getFieldProps('name',{
            initialValue:''
        });
        let rejectLower = getFieldProps('RejectLower',{
            initialValue:''
        });
        let rejectUpper = getFieldProps('RejectUpper',{
            initialValue:''
        });
        let specLower = getFieldProps('SpecLower',{
            initialValue:''
        });
        let specUpper = getFieldProps('SpecUpper',{
            initialValue:''
        });
        let sixSigmaLower = getFieldProps('SixSigmaLower',{
            initialValue:''
        });
        let sixSigmaUpper = getFieldProps('SixSigmaUpper',{
            initialValue:''
        });
        let trendLower = getFieldProps('TrendLower',{
            initialValue:''
        });
        let trendUpper = getFieldProps('TrendUpper',{
            initialValue:''
        });
        return(
            <Modal title={lang.newFunctionSize} visible={this.props.addVisible}
                   onOk={this.handlerNewFunctionSizeOk.bind(this)} onCancel={this.handlerNewFunctionSizCancel.bind(this)}>
                <Form form={this.props.form} horizontal>
                    <Collapse defaultActiveKey={['1','2','3']}  >
                        <Panel header={lang.basicInfo} key="1" >
                            <FormItem {...formItemLayout} label={lang.monitoringName}>
                                <Input type="text" {...name}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.formula}>
                                <Col span='21'>
                                    <Input type="textarea" disabled={true} {...formulaValue}/>
                                </Col>
                                <Col span='2' offset='1'>
                                    <Button type="primary" style={{height:'2em'}} onClick={this.handleEditFormulas.bind(this)}>{lang.edit}</Button>
                                    <MathTypeForm mathTypeVisible={mathTypeVisible} onDisplay={this.handleDisplayMathTypeModal.bind(this)} onGetFormula={this.handleGetFormulasValue.bind(this)}/>
                                </Col>
                            </FormItem>
                        </Panel>
                        <Panel header={lang.productionTrendSet} key="2">
                            <Row>
                                <Col span='12'>
                                    <FormItem {...formNumLayout} label={lang.trendUpperLimit}>
                                        <InputNumber {...trendUpper}/>
                                    </FormItem>
                                    <FormItem {...formNumLayout} label={lang.specUpperLimit}>
                                        <InputNumber {...specUpper}/>
                                    </FormItem>
                                    <FormItem {...formNumLayout} label={lang.rejectUpperLimit}>
                                        <InputNumber {...rejectUpper}/>
                                    </FormItem>
                                </Col>
                                <Col span='12'>
                                    <FormItem {...formNumLayout} label={lang.trendLowerLimit}>
                                        <InputNumber {...trendLower}/>
                                    </FormItem>
                                    <FormItem {...formNumLayout} label={lang.specLowerLimit}>
                                        <InputNumber {...specLower}/>
                                    </FormItem>
                                    <FormItem {...formNumLayout} label={lang.rejectLowerLimit}>
                                        <InputNumber {...rejectLower}/>
                                    </FormItem>
                                </Col>
                            </Row>
                        </Panel>
                        <Panel header={lang.technologyTrendSet} key="3">
                            <Row>
                                <Col span='12'>
                                    <FormItem {...formNumLayout} label={lang.cpUpperLimit}>
                                        <InputNumber {...cpUpper}/>
                                    </FormItem>
                                    <FormItem {...formNumLayout} label={lang.cpkUpperLimit}>
                                        <InputNumber {...cpkUpper}/>
                                    </FormItem>
                                    <FormItem {...formNumLayout} label={lang.sixUpperLimit}>
                                        <InputNumber {...sixSigmaUpper}/>
                                    </FormItem>
                                </Col>
                                <Col span='12'>
                                    <FormItem {...formNumLayout} label={lang.cpLowerLimit}>
                                        <InputNumber {...cpLower}/>
                                    </FormItem>
                                    <FormItem {...formNumLayout} label={lang.cpkLowerLimit}>
                                        <InputNumber {...cpkLower}/>
                                    </FormItem>
                                    <FormItem {...formNumLayout} label={lang.sixLowerLimit}>
                                        <InputNumber {...sixSigmaLower}/>
                                    </FormItem>
                                </Col>
                            </Row>
                        </Panel>
                    </Collapse>
                    <Row style={{marginTop:'1em'}}>
                        <FormItem {...formItemLayout} label={lang.monitoringLevel}>
                            <Select  />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.description}>
                            <Input type="text" {...description}/>
                        </FormItem>
                    </Row>
                </Form>
            </Modal>
        )
    }

    handleEditFormulas(){
        this.setState({
            mathTypeVisible: true
        });
    }

    handleDisplayMathTypeModal(visible){
        this.setState({
            mathTypeVisible: visible
        });
    }

    handleGetFormulasValue(value){
        this.setState({
            formula: value
        });
    }

    handlerSubmit(obj){
        let {partId,lang} = this.props;
        let {formula} = this.state;
        let options = {
            feature:{
                modelId: partId,
                code:obj.name,
                name:obj.name,
                description:obj.description,
                dimensions:[{
                    code:obj.name,
                    name:obj.name,
                    description:obj.description,
                    formula:formula,
                    tolerances:[{
                        dimensionId:0,
                        code:'CpkLower',
                        name:'CpkLower',
                        value:obj.CpkLower
                    },{
                        dimensionId:0,
                        code:'CpkUpper',
                        name:'CpkUpper',
                        value:obj.CpkUpper
                    },{
                        dimensionId:0,
                        code:'CpLower',
                        name:'CpLower',
                        value:obj.CpLower
                    },{
                        dimensionId:0,
                        code:'CpUpper',
                        name:'CpUpper',
                        value:obj.CpUpper
                    },{
                        dimensionId:0,
                        code:'RejectLower',
                        name:'RejectLower',
                        value:obj.RejectLower
                    },{
                        dimensionId:0,
                        code:'RejectUpper',
                        name:'RejectUpper',
                        value:obj.RejectUpper
                    },{
                        dimensionId:0,
                        code:'SpecLower',
                        name:'SpecLower',
                        value:obj.SpecLower
                    },{
                        dimensionId:0,
                        code:'SpecUpper',
                        name:'SpecUpper',
                        value:obj.SpecUpper
                    },{
                        dimensionId:0,
                        code:'SixSigmaLower',
                        name:'SixSigmaLower',
                        value:obj.SixSigmaLower
                    },{
                        dimensionId:0,
                        code:'SixSigmaUpper',
                        name:'SixSigmaUpper',
                        value:obj.SixSigmaUpper
                    },{
                        dimensionId:0,
                        code:'TrendLower',
                        name:'TrendLower',
                        value:obj.TrendLower
                    },{
                        dimensionId:0,
                        code:'TrendUpper',
                        name:'TrendUpper',
                        value:obj.TrendUpper
                    }]
                }]
            }
        };
        addMonitoring(options).then(({response,body}) => {
            message.success(lang.addSuccessfully);
            this.props.onDisplay(false);
        }).then(() => {
            this.props.getModelDetailRequest({modelId:partId});
        }).catch(err =>{
            this.props.setError(err);
        });
    }
    handlerNewFunctionSizeOk(){
        let form = this.props.form;
        form.validateFields((errors, values) => {
            this.handlerSubmit(values);
        });
    }

    handlerNewFunctionSizCancel(){
        this.props.onDisplay(false);
    }
}

NewFunctionSizeForm = createForm()(NewFunctionSizeForm);

export default reduxUtility.connectComponent({
    component: NewFunctionSizeForm,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});