/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Form,Select,InputNumber,Modal,Input,message} from 'antd';
import ColorPicker from 'react-color-picker';
const Option = Select.Option;

const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;

String.prototype.colorHex = function(){
    var that = this;
    if(/^(rgb|RGB)/.test(that)){
        var aColor = that.replace(/(?:||rgb|RGB)*/g,"").split(",");
        var strHex = "#";
        for(var i=0; i<aColor.length; i++){
            var hex = Number(aColor[i]).toString(16);
            if(hex === "0"){
                hex += hex;
            }
            strHex += hex;
        }
        if(strHex.length !== 7){
            strHex = that;
        }
        return strHex;
    }else if(reg.test(that)){
        var aNum = that.replace(/#/,"").split("");
        if(aNum.length === 6){
            return that;
        }else if(aNum.length === 3){
            var numHex = "#";
            for(var i=0; i<aNum.length; i+=1){
                numHex += (aNum[i]+aNum[i]);
            }
            return numHex;
        }
    }else{
        return that;
    }
};

String.prototype.colorRgb = function(){
    var sColor = this.toLowerCase();
    if(sColor && reg.test(sColor)){
        if(sColor.length === 4){
            var sColorNew = "#";
            for(var i=1; i<4; i+=1){
                sColorNew += sColor.slice(i,i+1).concat(sColor.slice(i,i+1));
            }
            sColor = sColorNew;
        }
        var sColorChange = [];
        for(var i=1; i<7; i+=2){
            sColorChange.push(parseInt(sColor.slice(i,i+2),16));
        }
        return sColorChange;
    }else{
        return sColor;
    }
};

class LineStyleModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            width: 2,
            type: 'solid',
            colorValue: 'rgb(0,0,0)'
        };
    }

    render(){
        const {lang,visible} = this.props;
        const {width,type,colorValue} = this.state;
        const lineColor = colorValue.colorHex();
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12,offset: 1}
        };
        return (
            <Modal title={lang.settingLine} visible={visible} onOk={this.handleSettingLineOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <div style={{display: ''}}>
                        <ColorPicker value={lineColor} onDrag={this.handleDrag.bind(this)} saturationWidth={300}/>
                    </div>
                    <Form form={this.props.form} horizontal>
                        <Form.Item {...formItemLayout} label={lang.lineWidth}>
                            <InputNumber value={width} onChange={this.handleLineWidthChange.bind(this)} />
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.lineType}>
                            <Select value={type} onChange={this.handleLineTypeChange.bind(this)}>
                                <Option value="solid">{lang.solidLine}</Option>
                                <Option value="dashed">{lang.dashedLine}</Option>
                            </Select>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    handleDrag(color){
        console.log(111,color.colorRgb());
    }

    handleLineWidthChange(value){
        this.setState({
            width: value
        });
    }

    handleLineTypeChange(value){
        this.setState({
            type: value
        });
    }

    handleSettingLineOk(){
        const {onShowModal,onChange} = this.props;
        if(onChange){
            const {width,type} = this.state;
            const lineObj = {
                width: width,
                type: type
            };
            onChange(lineObj);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSettingCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: LineStyleModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});