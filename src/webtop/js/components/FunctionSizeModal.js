/**
 * Created by benyue.liu on 2016/5/30.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,InputNumber,Select,message,Modal} from 'antd';
import {addMonitoring,editMonitoring} from '../apis/monitoringManagementApi';
import MathTypeModal from '../components/MathTypeModal';
import VForm from '../components/VForm';

const createForm = Form.create;
const FormItem = Form.Item;
const Option = Select.Option;

class FunctionSizeForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            mathTypeVisible: false,
            formulaValue: null,
            argumentsList: []
        };
    }

    render(){
        let {lang,data} = this.props;
        let {mathTypeVisible,formulaValue} = this.state;
        const { getFieldProps } = this.props.form;
        let formula = data.formula;
        console.log("data",data);
        if(formulaValue){
            formula = formulaValue;
        }
        let equation = this.getEquation(formula);

        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 16,offset:1 }
        };
        const formNumLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 10,offset:1 }
        };

        const basicInfo = (data,formula) => {
            if(!data.key || formula){
                return <div>
                    <div className="v-form-group">
                        <div className="v-form-group-title">{lang.basicInfo}</div>
                    </div>
                    <FormItem {...formItemLayout} label={lang.monitoringName}>
                        <Input type="text" {...getFieldProps("name",{initialValue: data.name || ''})}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.formula}>
                        <Col span='21'>
                            <Input type="textarea" disabled={true} {...getFieldProps("equation",{initialValue: equation})}/>
                        </Col>
                        <Col span='2' offset='1'>
                            <Button type="primary" style={{height:'2em'}} onClick={this.handleEditFormulas.bind(this)}>{lang.edit}</Button>
                            <MathTypeModal mathTypeVisible={mathTypeVisible} formula={formula} onArgumentsList={this.getArgumentsList.bind(this)} onDisplay={this.handleDisplayMathTypeModal.bind(this)} onChangeFormula={this.handleFormulaChange.bind(this)}/>
                        </Col>
                    </FormItem>
                </div>
            }else{
                return '';
            }
        };
        return(
                <Form form={this.props.form} horizontal>
                    {basicInfo(data,formula)}
                    <div className="v-form-group">
                        <div className="v-form-group-title">{lang.productionTrendSet}</div>
                    </div>
                    <Row>
                        <Col span='12'>
                            <FormItem {...formNumLayout} label={lang.trendUpperLimit}>
                                <InputNumber {...getFieldProps('TrendUpper',{initialValue: data.TrendUpper || ''})}/>
                            </FormItem>
                            <FormItem {...formNumLayout} label={lang.specUpperLimit}>
                                <InputNumber {...getFieldProps('SpecUpper',{initialValue: data.SpecUpper || ''})}/>
                            </FormItem>
                            <FormItem {...formNumLayout} label={lang.rejectUpperLimit}>
                                <InputNumber {...getFieldProps('RejectUpper',{initialValue: data.RejectUpper || ''})}/>
                            </FormItem>
                        </Col>
                        <Col span='12'>
                            <FormItem {...formNumLayout} label={lang.trendLowerLimit}>
                                <InputNumber {...getFieldProps('TrendLower',{initialValue: data.TrendLower || ''})}/>
                            </FormItem>
                            <FormItem {...formNumLayout} label={lang.specLowerLimit}>
                                <InputNumber {...getFieldProps('SpecLower',{initialValue: data.SpecLower || ''})}/>
                            </FormItem>
                            <FormItem {...formNumLayout} label={lang.rejectLowerLimit}>
                                <InputNumber {...getFieldProps('RejectLower',{initialValue: data.RejectLower || ''})}/>
                            </FormItem>
                        </Col>
                    </Row>
                    <div className="v-form-group">
                        <div className="v-form-group-title">{lang.technologyTrendSet}</div>
                    </div>
                    <Row>
                        <Col span='12'>
                            <FormItem {...formNumLayout} label={lang.cpUpperLimit}>
                                <InputNumber {...getFieldProps('CpUpper',{initialValue: data.CpUpper || ''})}/>
                            </FormItem>
                            <FormItem {...formNumLayout} label={lang.cpkUpperLimit}>
                                <InputNumber {...getFieldProps('CpkUpper',{initialValue: data.CpkUpper || ''})}/>
                            </FormItem>
                            <FormItem {...formNumLayout} label={lang.sixUpperLimit}>
                                <InputNumber {...getFieldProps('SixSigmaUpper',{initialValue: data.SixSigmaUpper || ''})}/>
                            </FormItem>
                        </Col>
                        <Col span='12'>
                            <FormItem {...formNumLayout} label={lang.cpLowerLimit}>
                                <InputNumber {...getFieldProps('CpLower',{initialValue: data.CpLower || ''})}/>
                            </FormItem>
                            <FormItem {...formNumLayout} label={lang.cpkLowerLimit}>
                                <InputNumber {...getFieldProps('CpkLower',{initialValue: data.CpkLower || ''})}/>
                            </FormItem>
                            <FormItem {...formNumLayout} label={lang.sixLowerLimit}>
                                <InputNumber {...getFieldProps('SixSigmaLower',{initialValue: data.SixSigmaLower || ''})}/>
                            </FormItem>
                        </Col>
                    </Row>
                    <Row style={{marginTop:'1em'}}>
                        <FormItem {...formItemLayout} label={lang.monitoringLevel}>
                            <Select  />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.description}>
                            <Input type="text" {...getFieldProps('description',{initialValue: data.description || ''})}/>
                        </FormItem>
                    </Row>
                    <Row style={{marginTop:'1em'}} type="flex" justify="end">
                        <Col span="4">
                            <Button type="primary" htmlType="submit" onClick={this.handleSave.bind(this)}>{lang.save}</Button>
                        </Col>
                        <Col span="4">
                            <Button onClick={this.handleCancel.bind(this)}>{lang.cancel}</Button>
                        </Col>
                    </Row>
                </Form>
        )
    }

    getEquation(formula){
        let {model} = this.props;
        let features = null;
        let equation = '';
        if(model){
            features = model.get('features');
        }
        if(features&&formula){
            equation = formula.equation;
            let parameters = formula.parameters;
            if(parameters&&parameters.length){
                parameters.forEach(parameter => {
                    let pointId = parameter.pointId;
                    features.forEach(feature => {
                        let dimensions = feature.get('dimensions');
                        dimensions.forEach(dimension => {
                            let id = dimension.get("id");
                            if(pointId == id && equation.indexOf(parameter.name) != -1){
                                let featureName = feature.get("name");
                                if (dimension.get("code")) {
                                    featureName = feature.get("name") + "[" + dimension.get("code") + "]";
                                }
                                let reg = new RegExp(parameter.name, "g");
                                equation = equation.replace(reg,featureName);
                            }
                        });
                    });
                });
            }
        }
        return equation;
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

    handleSubmit(obj){
        console.log("obj",obj);
        let {partId,lang,data} = this.props;
        let {formulaValue} = this.state;
        let formula = [];
        if(data){
            formula = data.formula;
        }
        if(formulaValue){
            formula = formulaValue;
        }
        let options = {
            feature:{
                modelId: partId,
                code:obj.name,
                name:obj.name,
                description:obj.description,
                dimensions: [{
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
        if(data&&data.key){
            options.featureId = data.key;
            let feature = options.feature;
            feature.id = data.key;
            let dimensions = feature.dimensions;
            dimensions[0].id = data.key;
            editMonitoring(options).then(({response,body}) => {
                message.success(lang.editSuccessfully);
                this.setState({
                    formulaValue: null
                });
                this.props.onDisplay(false);
            }).then(() => {
                this.props.getModelDetailRequest({modelId:partId});
            }).catch(err =>{
                this.props.setError(err);
            });
        }else{
            addMonitoring(options).then(({response,body}) => {
                message.success(lang.addSuccessfully);
                this.props.onDisplay(false);
                this.setState({
                    formulaValue: null
                });
            }).then(() => {
                this.props.getModelDetailRequest({modelId:partId});
            }).catch(err =>{
                this.props.setError(err);
            });
        }
    }

    handleSave(){
        let form = this.props.form;
        form.validateFields((errors, values) => {
            this.handleSubmit(values);
        });
    }

    handleCancel(){
        this.props.onDisplay(false);
    }

    handleFormulaChange(formula){
        this.setState({
            formulaValue: formula
        });
    }

    getArgumentsList(list){
        this.setState({
            argumentsList: list
        });
    }
}

class FunctionSizeModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            FunctionSizeForm : Form.create()(FunctionSizeForm)
        };
    }

    render(){
        let {lang,functionSizeVisible,feature,setError,getModelDetailRequest,partId} = this.props;
        let {FunctionSizeForm} = this.state;
        let model = this.getModel(this.props);
        let title = lang.newFunctionSize;
        if(feature&&feature.key){
            title = lang.editMonitoringPointMessage;
        }
        return (
            <Modal title={title} visible={functionSizeVisible} footer={[]} onCancel={this.handleFunctionSizCancel.bind(this)}>
                <FunctionSizeForm partId={partId} data={feature} model={model} lang={lang} onDisplay={this.props.onDisplay} setError={setError} getModelDetailRequest={getModelDetailRequest}/>
            </Modal>
        )
    }

    componentWillReceiveProps(nextProps) {
        if (this.props.feature != nextProps.feature) {
            if (__DEV__) {
                console.log("New FunctionSizeForm created.");
            }

            this.setState({
                FunctionSizeForm: Form.create()(FunctionSizeForm)
            });
        }
        const {partCatalogCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {models, regions} = nextProps;
        let modelId,regionId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        const model = models.getById(modelId);
        const features = model.get('features');
        if (!features) {
            this.props.getModelDetailRequest({modelId});
        }
    }

    getModel(props) {
        const {partCatalogCurrentNode} = props.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return null;
        }
        const {models, regions} = props;
        let modelId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            const regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        const model = models.getById(modelId);
        return model;
    }

    handleFunctionSizCancel(){
        this.props.onDisplay(false);
    }
}

export default reduxUtility.connectComponent({
    component: FunctionSizeModal,
    stateProps: [
        'lang',
        'appState',
        'regions',
        'features',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});