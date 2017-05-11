/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import {Input} from 'antd';

class TextControl extends Component {

    render() {
        const {component,zIndex,componentState} = this.props;
        const {top,left,width,height,fontColor=[0,0,0],fontFamily,fontSize,fontStyle,text,
            deleteLineChecked,underlineChecked} = objectUtility.integratedReportComponentData(component);
        let divStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            divStyle = Object.assign(divStyle,{zIndex: zIndex});
        }
        let textStyle = {
            color: `rgb(${fontColor[0]},${fontColor[1]},${fontColor[2]})`,
            fontFamily: fontFamily || 'normal',
            fontStyle: 'normal',
            fontSize: fontSize || 12
        };
        if(fontStyle && fontStyle.indexOf('italic') > -1){
            textStyle.fontStyle = 'italic';
        }
        if(fontStyle && fontStyle.indexOf('bold') > -1){
            textStyle.fontWeight = 'bold';
        }
        if(deleteLineChecked && underlineChecked){
            textStyle.textDecoration = 'line-through underline';
        }else{
            if(deleteLineChecked){
                textStyle.textDecoration = 'line-through';
            }
            if(underlineChecked){
                textStyle.textDecoration = 'underline';
            }
        }
        const showInput = componentState != 'view' && (zIndex || !text);
        return <div style={divStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            {
                showInput ? <Input type="textarea" value={text || ''} style={textStyle}
                                onChange={this.handleTextChange.bind(this)}/> :
                    <span className="v-text-span" style={textStyle}>{text}</span>
            }
        </div>
    }

    handleTextChange(e){
        e = e || window.event;
        e.stopPropagation();
        const {component,onTextChange,index} = this.props;
        const {attributes} = component || {};
        let list = attributes && [].concat(attributes);
        list && list.forEach(item => {
            if(item.name == 'text'){
                item.value = e.target.value;
            }
        });
        const currentComponent = Object.assign({},component,{attributes: list});
        onTextChange && onTextChange(currentComponent,index);
    }

    handleSelectCurrentImageComponent(){
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }
}

module.exports = TextControl;