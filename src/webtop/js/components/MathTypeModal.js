/**
 * Created by benyue.liu on 2016/5/30.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Input,message,Modal,Table} from 'antd';
import SelectPointsForm from '../components/SelectPointsForm';

class MathTypeModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            formulaData: null,
            pointsVisible: false,
            rowKey: ''
        };
    }

    render(){
        let {lang,mathTypeVisible,formula} = this.props;
        let {pointsVisible,formulaData} = this.state;
        if(formulaData){
            formula = formulaData;
        }
        let equation = '';
        if(formula){
            equation = formula.equation;
        }
        let data = this.getParametersTableData(formula);
        if(data){
            data.forEach((item,index) => {
                item.key = index;
            });
        }
        let formulaTitle = lang.formulaAs + ":{F1}-{F2}";
        let columns = [{
            title: lang.arguments,
            dataIndex: 'name',
            width:200
        },{
            title: lang.monitoringPoints,
            dataIndex: 'pointName',
            width:200
        }];
        const argumentsBtn = {
            width:60
        };
        const operationBtn = {
            width:100
        };
        const operationBtn2 = {
            width:75
        };
        const rowMarginTop = {
            marginTop:5
        };
        const args1 = ["F1","F2","F3","F4","F5","F6","F7","F8","F9","F10"];
        const args2 = ["F11","F12","F13","F14","F15","F16","F17","F18","F19","F20"];
        let argsArray = data => data.map((item) => {
            let title = "{" + item + "}";
            return <Col span={2} key={item}>
                <Button style={argumentsBtn} key={item} onClick={this.handleClickArgs.bind(this,title,item)}>{item}</Button>
            </Col>;
        });
        const operaations1 = ["+","-","*","/","(",")"];
        const operaations2 = ["POWER","COS","ACOS","SIN","ASIN","TAN","ATAN"];
        const operaations3 = ["ABS","MIN","MAX","SQR","SQRT","DEGTORAD","RADTODEG"];
        let operaationsArray = (data,num) => data.map((item) => {
            let title = item;
            if(num == 3){
                title = item + "()";
            }
            return <Col span={num} key={item}>
                <Button style={operationBtn} key={item} onClick={this.handleClickOperations.bind(this,title)}>{item}</Button>
            </Col>;
        });

        return (
            <Modal title={lang.mathType} visible={mathTypeVisible} width={700}
                   onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                <div className="v-form-group">
                    <div className="v-form-group-title">{formulaTitle}</div>
                </div>
                <Row>
                    <Input type="textarea" value={equation} onChange={this.handleInputChange.bind(this)}/>
                </Row>
                <div className="v-form-group">
                    <div className="v-form-group-title">{lang.arguments}</div>
                </div>
                <Row  type="flex" justify="space-between" align="middle">
                    {argsArray(args1)}
                </Row>
                <Row type="flex" justify="space-around" align="middle" style={rowMarginTop}>
                    {argsArray(args2)}
                </Row>
                <div className="v-form-group">
                    <div className="v-form-group-title">{lang.operation}</div>
                </div>
                <Row type="flex" justify="space-between" align="middle">
                    {operaationsArray(operaations1,4)}
                </Row>
                <Row type="flex" justify="space-around" align="middle" style={rowMarginTop}>
                    {operaationsArray(operaations2,3)}
                </Row>
                <Row type="flex" justify="space-between" align="middle" style={rowMarginTop}>
                    {operaationsArray(operaations3,3)}
                </Row>
                <div className="v-form-group">
                    <div className="v-form-group-title">{lang.argumentsBinding}</div>
                </div>
                <Table columns={columns} onRowClick={this.handleGetRowData.bind(this)} dataSource={data} pagination={false} scroll={{ y: 200 }} locale={{ emptyText: ''}} bordered/>
                <SelectPointsForm pointsVisible={pointsVisible} onDisplay={this.handleDisplayPointsModal.bind(this)} onSelectPoints={this.handleGetPoint.bind(this)}/>
            </Modal>
        )
    }

    componentWillReceiveProps(nextProps) {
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
        if (this.props.formula != nextProps.formula) {
            this.setState({
                formulaData: null
            });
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

    getParametersTableData(formula){
        let model = this.getModel(this.props);
        let features = null;
        let dataSource = [];
        if(model){
            features = model.get('features');
        }
        if(features&&formula){
            let parameters = formula.parameters;
            if(parameters&&parameters.length){
                parameters.forEach(parameter => {
                    let pointId = parameter.pointId;
                    let obj = {
                        name: parameter.name,
                        pointName: '',
                        id: ''
                    };
                    if (pointId) {
                        features.forEach(feature => {
                            let dimensions = feature.get('dimensions');
                            dimensions.forEach(dimension => {
                                let id = dimension.get("id");
                                let featureName = feature.get("name");
                                if (dimension.get("code")) {
                                    featureName = feature.get("name") + "[" + dimension.get("code") + "]";
                                }
                                if (pointId == id) {
                                    obj.name = parameter.name;
                                    obj.pointName = featureName;
                                    obj.id = id;
                                }
                            });
                        });
                    }
                    dataSource.push(obj);
                });
            }
        }
        return dataSource;
    }

    handleClickArgs(text,value,e){
        let {formula} = this.props;
        let {formulaData} = this.state;
        let array = [];
        let equation = '';
        if(formula){
            array = [].concat(formula.parameters);
            equation = formula.equation;
        }
        if(formulaData){
            array = [].concat(formulaData.parameters);
            equation = formulaData.equation;
        }
        let isExit = this.arrayIsElement(array,value);
        if(!isExit){
            let obj = {
                name: value,
                pointId: ''
            };
            array.push(obj);
        }
        this.setState({
            formulaData: {
                equation: equation + text,
                parameters: array
            }
        });
    }

    arrayIsElement(array,ele){
        let isExit = false;
        array.forEach(item => {
            if(item.name == ele){
                isExit = true;
                return;
            }
        });
        return isExit;
    }

    handleGetRowData(rowdata){
        this.setState({
            pointsVisible: true,
            rowKey: rowdata.name
        });
    }

    handleDisplayPointsModal(visible){
        this.setState({
            pointsVisible: visible
        });
    }

    handleGetPoint(points){
        if(!points){
            return;
        }
        let {formula} = this.props;
        let {formulaData} = this.state;
        let equation = '';
        let array = [];
        if(formula){
            array = [].concat(formula.parameters);
            equation = formula.equation;
        }
        if(formulaData){
            equation = formulaData.equation;
            array = [].concat(formulaData.parameters);
        }
        let {rowKey} = this.state;
        array.forEach(item => {
            if(item.name == rowKey){
                item.pointId = points[0].key;
            }
        });

        this.setState({
            formulaData: {
                equation: equation,
                parameters: array
            }
        });
    }

    handleClickOperations(text, e){
        let {formula} = this.props;
        let {formulaData} = this.state;
        let equation = '';
        let parameters = [];
        if(formula){
            equation = formula.equation;
            parameters = formula.parameters;
        }
        if(formulaData){
            equation = formulaData.equation;
            parameters = formula.parameters;
        }
        this.setState({
            formulaData: {
                equation: equation + text,
                parameters: parameters
            }
        });
    }

    handleInputChange(e){
        let {formula} = this.props;
        let {formulaData} = this.state;
        if(!formula){
            return;
        }
        let array = [].concat(formula.parameters);
        if(formulaData){
            array = [].concat(formulaData.parameters);
        }
        let value = e.target.value;
        array.forEach((item,index) => {
            if(value.indexOf(item.name) == -1){
                array.splice(index,1);
            }
        });
        this.setState({
            formulaData: {
                equation: value,
                parameters: array
            }
        });
    }

    handleOk(){
        let {lang,formula} = this.props;
        let {formulaData} = this.state;
        if(formulaData){
            formula = formulaData;
        }
        let isBindPoint = true;
        if(formula){
            let parameters = formula.parameters;
            if(parameters){
                parameters.forEach(item => {
                    if(!item.pointId){
                        message.error("\""+item.name+"\""+lang.argumentsNoBindPoint);
                        isBindPoint = false;
                        return null;
                    }
                });
            }
        }

        if(isBindPoint){
            this.props.onChangeFormula(formula);
            this.props.onDisplay(false);
        }
    }

    handleCancel(){
        this.props.onDisplay(false);
    }
}

export default reduxUtility.connectComponent({
    component: MathTypeModal,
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