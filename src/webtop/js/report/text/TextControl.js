/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import {Input} from 'antd';

class TextControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            textValue: ''
        };
    }

    render() {
        const {component,zIndex,componentState} = this.props;
        const {textValue} = this.state;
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
        return <div style={divStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            {
                zIndex || !textValue ? <Input type="textarea" value={textValue || ''} style={textStyle} onBlur={this.handleInputBlur.bind(this)}
                                onChange={this.handleTextChange.bind(this)}/> :
                    <span className="v-text-span" style={textStyle}>{textValue}</span>
            }
        </div>
    }

    componentDidMount(){
        const {component} = this.props;
        const {attributes} = component || {};
        let list = attributes && [].concat(attributes);
        let textData = '';
        list && list.forEach(item => {
            if(item.name == 'text'){
                textData = item.value;
            }
        });
        this.setState({
            textValue: textData || ''
        });
    }

    handleTextChange(e){
        e = e || window.event;
        e.stopPropagation();
        this.setState({
            textValue: e.target.value
        });
    }

    handleInputBlur(e){
        e = e || window.event;
        e.stopPropagation();
        const {component,onTextChange,index} = this.props;
        const {attributes} = component || {};
        const {textValue} = this.state;
        let list = attributes && [].concat(attributes);
        list && list.forEach(item => {
            if(item.name == 'text'){
                item.value = textValue;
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