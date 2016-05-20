/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Select,Collapse,message,Modal} from 'antd';
import {editMonitoring} from '../apis/monitoringManagementApi';

const createForm = Form.create;
const FormItem = Form.Item;
const Option = Select.Option;
const Panel = Collapse.Panel;

class EditFunctionSizeForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            editVisible:false
        }
    }

    render(){
        let {lang,feature} = this.props;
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
            initialValue:feature.CpkLower
        });
        let cpkUpper = getFieldProps('CpkUpper',{
            initialValue:feature.CpkUpper
        });
        let cpLower = getFieldProps('CpLower',{
            initialValue:feature.CpLower
        });
        let cpUpper = getFieldProps('CpUpper',{
            initialValue:feature.CpUpper
        });
        let description = getFieldProps('description',{
            initialValue:feature.description
        });
        let rejectLower = getFieldProps('RejectLower',{
            initialValue:feature.RejectLower
        });
        let rejectUpper = getFieldProps('RejectUpper',{
            initialValue:feature.RejectUpper
        });
        let specLower = getFieldProps('SpecLower',{
            initialValue:feature.SpecLower
        });
        let specUpper = getFieldProps('SpecUpper',{
            initialValue:feature.SpecUpper
        });
        let sixSigmaLower = getFieldProps('SixSigmaLower',{
            initialValue:feature.SixSigmaLower
        });
        let sixSigmaUpper = getFieldProps('SixSigmaUpper',{
            initialValue:feature.SixSigmaUpper
        });
        let trendLower = getFieldProps('TrendLower',{
            initialValue:feature.TrendLower
        });
        let trendUpper = getFieldProps('TrendUpper',{
            initialValue:feature.TrendUpper
        });

        return(
            <Row>
                <Button onClick={this.handlerClick.bind(this)}>{lang.edit}</Button>
                <Modal title={lang.newFunctionSize} visible={this.state.editVisible}
                       onOk={this.handlerOk.bind(this)} onCancel={this.handlerCancel.bind(this)}>
                    <Form form={this.props.form} horizontal>
                        <Collapse defaultActiveKey={['1','2']}  >
                            <Panel header={lang.productionTrendSet} key="1">
                                <Row>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.trendUpperLimit}>
                                            <Input type="number" {...trendUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.specUpperLimit}>
                                            <Input type="number" {...specUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.rejectUpperLimit}>
                                            <Input type="number" {...rejectUpper}/>
                                        </FormItem>
                                    </Col>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.trendLowerLimit}>
                                            <Input type="number" {...trendLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.specLowerLimit}>
                                            <Input type="number" {...specLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.rejectLowerLimit}>
                                            <Input type="number" {...rejectLower}/>
                                        </FormItem>
                                    </Col>
                                </Row>
                            </Panel>
                            <Panel header={lang.technologyTrendSet} key="2">
                                <Row>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.cpUpperLimit}>
                                            <Input type="number" {...cpUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.cpkUpperLimit}>
                                            <Input type="number" {...cpkUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.sixUpperLimit}>
                                            <Input type="number" {...sixSigmaUpper}/>
                                        </FormItem>
                                    </Col>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.cpLowerLimit}>
                                            <Input type="number" {...cpLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.cpkLowerLimit}>
                                            <Input type="number" {...cpkLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.sixLowerLimit}>
                                            <Input type="number" {...sixSigmaLower}/>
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
            </Row>
        )
    }

    handlerClick(){
        let {feature} = this.props;
        if(feature.key){
            this.setState({
                editVisible:true
            });
        }
    }
    handlerSubmit(obj){
        let {partId,feature,lang} = this.props;
        let featureId = feature.key;
        let options = {
            featureId: featureId,
            feature:{
                id: featureId,
                modelId: partId,
                code:feature.parentCode,
                name:feature.parentCode,
                description:obj.description,
                dimensions:[{
                    id:featureId,
                    code:feature.childrenCode,
                    name:feature.childrenCode,
                    description:obj.description,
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
                    },{
                        dimensionId:0,
                        code:'Nominal',
                        name:'Nominal',
                        value:feature.Nominal
                    }]
                }]
            }
        };
        editMonitoring(featureId,options).then(({response,body}) => {
            message.success(lang.editSuccessfully);
            this.props.onSuccess(true);
        }).then(() => {
            this.setState({
                editVisible:false
            });
        }).catch(err =>{
            this.props.setError(err);
        });
    }

    handlerOk(){
        let form = this.props.form;
        form.validateFields((errors, values) => {
            this.handlerSubmit(values);
        });
    }

    handlerCancel(){
        this.setState({
            editVisible:false
        });
    }
}

EditFunctionSizeForm = createForm()(EditFunctionSizeForm);

export default reduxUtility.connectComponent({
    component: EditFunctionSizeForm,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});