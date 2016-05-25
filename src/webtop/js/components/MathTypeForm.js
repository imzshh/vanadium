/**
 * Created by benyue.liu on 2016/5/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Input,message,Modal,Table} from 'antd';
import SelectPointsForm from '../components/SelectPointsForm';

class MathTypeForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            textareaValue: '',
            pointsVisible: false,
            rowKey: '',
            data: []
        };
    }

    render(){
        let {lang,mathTypeVisible} = this.props;
        let {textareaValue,data,pointsVisible} = this.state;
        console.log(data);
        if(data.length){
            data.forEach((item,index) => {
                item.key = index;
            });
        }
        let formulaTitle = lang.formulaAs + ":{F1}-{F2}";
        let columns = [{
            title: lang.arguments,
            dataIndex: 'args',
            width:200
        },{
            title: lang.monitoringPoints,
            dataIndex: 'points',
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
            return <Col span={2}>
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
            return <Col span={num}>
                        <Button style={operationBtn} key={item} onClick={this.handleClickOperations.bind(this,title)}>{item}</Button>
                    </Col>;
        });

        return (
            <Modal title={lang.mathType} visible={mathTypeVisible} width="700"
                   onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                <div className="v-form-group">
                    <div className="v-form-group-title">{formulaTitle}</div>
                </div>
                <Row>
                    <Input type="textarea" value={textareaValue} onChange={this.handleInputChange.bind(this)}/>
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

    handleClickArgs(text,value,e){
        let {textareaValue,data} = this.state;
        let array = [].concat(data);
        let isExit = this.arrayIsElement(array,value);
        if(!isExit){
            let obj = {
                args: value,
                points: ''
            };
            array.push(obj);
        }
        this.setState({
            data: array,
            textareaValue: textareaValue + text
        });
    }

    arrayIsElement(array,ele){
        let isExit = false;
        array.forEach(item => {
            if(item.args == ele){
                isExit = true;
                return;
            }
        });
        return isExit;
    }

    handleGetRowData(rowdata){
        this.setState({
            pointsVisible: true,
            rowKey: rowdata.args
        });
    }

    handleDisplayPointsModal(visible){
        this.setState({
            pointsVisible: visible
        });
    }

    handleGetPoint(points){
        let {data,rowKey} = this.state;
        let array = [].concat(data);
        array.forEach(item => {
            if(item.args == rowKey){
                item.id = points[0].key;
                item.points = points[0].name;
            }
        });
        this.setState({
            data: array
        });
    }

    handleClickOperations(text, e){
        let {textareaValue} = this.state;
        this.setState({
            textareaValue: textareaValue + text
        });
    }

    handleInputChange(e){
        let {data} = this.state;
        let value = e.target.value;
        let array = [].concat(data);
        array.forEach((item,index) => {
            if(value.indexOf(item.args) == -1){
                array.splice(index,1);
            }
        });
        this.setState({
            data: array,
            textareaValue: value
        });
    }

    handleOk(){
        let {lang} = this.props;
        let {data} = this.state;
        let parameters = [];
        let equation = '';
        let isBindPoint = true;
        data.forEach(item => {
            if(item.id){
                let obj = {
                    name: item.args,
                    pointId: item.id
                };
                equation = equation + "{" + item.points +"}";
                parameters.push(obj);
            }else{
                message.error("\""+item.args+"\""+lang.argumentsNoBindPoint);
                isBindPoint = false;
                return null;
            }
        });
        if(isBindPoint){
            this.props.onGetFormula({equation:equation,parameters:parameters});
            this.props.onDisplay(false);
        }
    }

    handleCancel(){
        this.props.onDisplay(false);
    }
}

export default reduxUtility.connectComponent({
    component: MathTypeForm,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});