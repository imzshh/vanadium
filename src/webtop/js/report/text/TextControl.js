/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as fontUtility from '../../utilities/fontUtility';
import {Input} from 'antd';

function integratedTextData(component,textValue) {
    const {componentConfig} = component;
    const {top,left,width,height,text,fontType} = componentConfig || {};
    const initFontType = {
        r: 0,
        g: 0,
        b: 0,
        fontStyle: 0,
        fontSize: 10,
        fontName: ''
    };
    const textConfig = {
        top,
        left,
        width: width || 200,
        height: height || 30,
        text: textValue || text,
        fontType: fontType ? Object.assign({},initFontType,fontType) : initFontType
    };
    return Object.assign({},component,{componentConfig: textConfig});
}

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
        const {componentConfig} = integratedTextData(component) || {};
        const {top,left,width,height,fontType} = componentConfig || {};
        let divStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            divStyle = Object.assign(divStyle,{zIndex: zIndex});
        }
        let fontStyle = fontUtility.trimFontType(fontType);
        return <div style={divStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            {
                zIndex || !textValue ? <Input type="textarea" value={textValue} style={fontStyle} onBlur={this.handleInputBlur.bind(this)}
                                onChange={this.handleTextChange.bind(this)}/> :
                    <span className="v-text-span" style={fontStyle}>{textValue}</span>
            }
        </div>
    }

    componentDidMount(){
        const {component,onInitSet,index} = this.props;
        const textData = integratedTextData(component) || {};
        const {componentConfig} = textData || {};
        this.setState({
            textValue: componentConfig ? componentConfig.text : ''
        },() => {
            onInitSet && onInitSet(textData,index);
        });
    }

    handleTextChange(e){
        e = e || window.event;
        e.stopPropagation();
        this.setState({
            textValue: e.target.value
        });

    }

    handleInputBlur(){
        const {component,onInitSet,index} = this.props;
        const {textValue} = this.state;
        const textData = integratedTextData(component,textValue) || {};
        onInitSet && onInitSet(textData,index);
    }

    handleSelectCurrentImageComponent(){
        const {onSet,component,index} = this.props;
        const textData = integratedTextData(component) || {};
        onSet && onSet(textData,index);
    }
}

module.exports = TextControl;