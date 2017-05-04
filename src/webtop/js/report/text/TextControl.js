/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as fontUtility from '../../utilities/fontUtility';
import {Input} from 'antd';

function integratedTextData(component,textValue) {
    const {config} = component;
    const {style,text,fontType} = config || {};
    const initStyle = {
        width: 200,
        height: 30
    };
    const initFontType = {
        r: 0,
        g: 0,
        b: 0,
        fontStyle: 0,
        fontSize: 10,
        fontName: ''
    };
    const textConfig = {
        style: style ? Object.assign({},initStyle,style) : initStyle,
        text: textValue || text,
        fontType: fontType ? Object.assign({},initFontType,fontType) : initFontType
    };
    return Object.assign({},component,{config: textConfig});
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
        const {config} = integratedTextData(component) || {};
        const {style,fontType} = config || {};
        let divStyle = {width: 200,height: 30};
        if(style){
            divStyle = Object.assign(divStyle,style);
        }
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
        const {config} = textData || {};
        this.setState({
            textValue: config ? config.text : ''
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