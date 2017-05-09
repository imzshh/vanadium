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
        const {top,left,width,height,fontColor=[0,0,0],fontFamily,fontSize,text} = objectUtility.integratedReportComponentData(component);
        let divStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            divStyle = Object.assign(divStyle,{zIndex: zIndex});
        }
        let fontStyle = {
            color: `rgb(${fontColor[0]},${fontColor[1]},${fontColor[2]})`,
            fontFamily: fontFamily || 'normal',
            fontSize: fontSize || 12
        };
        return <div style={divStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            {
                zIndex || !textValue ? <Input type="textarea" value={text || ''} style={fontStyle}
                                onChange={this.handleTextChange.bind(this)}/> :
                    <span className="v-text-span" style={fontStyle}>{textValue}</span>
            }
        </div>
    }

    componentDidMount(){
        const {component} = this.props;
        let list = component && [].concat(component);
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
        },() => {
            this.handleInputBlur(e.target.value);
        });
    }

    handleInputBlur(textValue){
        const {component,onTextChange,index} = this.props;
        let list = component && [].concat(component);
        list && list.forEach(item => {
            if(item.name == 'text'){
                item.value = textValue;
            }
        });
        console.log('text',list,textValue);
        onTextChange && onTextChange(list,index);
    }

    handleSelectCurrentImageComponent(){
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }
}

module.exports = TextControl;