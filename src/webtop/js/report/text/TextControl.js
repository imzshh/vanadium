/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as fontUtility from '../../utilities/fontUtility';
import {Input} from 'antd';

class TextControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            textValue: ''
        };
    }

    render() {
        const {params,zIndex} = this.props;
        const {textValue} = this.state;
        const {style,text,fontType} = params || {};
        let defaultStyle = {
            width: 200,
            height: 50
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,style,{zIndex: zIndex});
        }
        let fontStyle = fontUtility.trimFontType(fontType);
        return <div style={defaultStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            <Input type="textarea" value={textValue} style={fontStyle} onChange={this.handleTextareaChange.bind(this)}/>
        </div>
    }

    handleTextareaChange(e){
        e = e || window.event;
        e.stopPropagation();
        const {params,onChange} = this.props;
        let value = {
            text: e.target.value
        };
        if(params){
            value = Object.assign({},params,value);
            this.setState({
                textValue: e.target.value
            });
        }
        // onChange && onChange(value);
    }

    handleSelectCurrentImageComponent(){
        const {onSet,params} = this.props;
        const {style} = params || {};
        let defaultStyle = {
            width: 200,
            height: 50
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        onSet && onSet(defaultStyle);
    }
}

module.exports = TextControl;