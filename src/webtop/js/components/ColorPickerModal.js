/**
 * Created by benyue.liu on 2016/8/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Radio,Slider,message} from 'antd';
import ColorPicker from 'react-color-picker';

const RadioGroup = Radio.Group;
const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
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

class ColorPickerModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            rValue: 0,
            gValue: 0,
            bValue: 0,
            colorType: 'r',
            colorValue: 'red',
            aValue: 100
        };
    }

    render(){
        const {lang,visible} = this.props;
        const {rValue,gValue,bValue,aValue,colorType,colorValue} = this.state;
        const divStyle = {
            backgroundColor: `rgba(${rValue},${gValue},${bValue},${aValue/100})`
        };
        let ulHtml = [];
        let liStyle = `rgba(${rValue},${gValue},${bValue},${aValue/100})`;

        if(colorType == 'a'){
            for(let i = 0;i < 101;i++){
                let colorObjOne = {
                    r: rValue,
                    g: gValue,
                    b: bValue,
                    a: i
                };
                liStyle = `rgba(${rValue},${gValue},${bValue},${i/100})`;
                let liHtml = <li key={i} style={{backgroundColor: liStyle}} onClick={this.handleGetRGBAValue.bind(this,colorObjOne)}></li>;
                ulHtml.push(liHtml);
            }
        }else{
            for(let j = 0;j < 256;j++){
                let colorObjTwo = {
                    r: rValue,
                    g: gValue,
                    b: bValue,
                    a: aValue
                };
                if(colorType == 'r'){
                    colorObjTwo.r = j;
                    liStyle = `rgba(${j},${gValue},${bValue},${aValue/100})`;
                }else if(colorType == 'g'){
                    colorObjTwo.g = j;
                    liStyle = `rgba(${rValue},${j},${bValue},${aValue/100})`;
                }else if(colorType == 'b'){
                    colorObjTwo.b = j;
                    liStyle = `rgba(${rValue},${gValue},${j},${aValue/100})`;
                }
                let liHtml = <li key={j} style={{backgroundColor: liStyle}} onClick={this.handleGetRGBAValue.bind(this,colorObjTwo)}></li>;
                ulHtml.push(liHtml);
            }
        }

        return (
            <Modal title={lang.selectColor} visible={visible} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                <div className="v-color-picker">
                    <ColorPicker value={colorValue} onDrag={this.handleDrag.bind(this)}></ColorPicker>
                </div>
            </Modal>
        )
    }

    handleDrag(color,value){
        console.log(111,color.colorRgb());
        console.log(222,value);
    }

    handleOk(){
        const {onChange,onShowModal} = this.props;
        const {rValue,gValue,bValue,aValue} = this.state;
        if(onChange){
            let colorObj = {
                r: rValue,
                g: gValue,
                b: bValue,
                a: aValue
            };
            onChange(colorObj);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleGetRGBAValue(obj){
        this.setState({
            rValue: obj.r,
            gValue: obj.g,
            bValue: obj.b,
            aValue: obj.a
        });
    }

    handleCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleRValueChange(value){
        this.setState({
            colorType: 'r',
            rValue: value
        });
    }

    handleGValueChange(value){
        this.setState({
            colorType: 'g',
            gValue: value
        });
    }

    handleBValueChange(value){
        this.setState({
            colorType: 'b',
            bValue: value
        });
    }

    handleAValueChange(value){
        this.setState({
            colorType: 'a',
            aValue: value
        });
    }
}

export default reduxUtility.connectComponent({
    component: ColorPickerModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});