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
        this.initTextStyle = {
            width: 200,
            height: 30
        }
    }

    render() {
        const {params,zIndex} = this.props;
        const {textValue} = this.state;
        const {style,text,fontType} = params || {};
        const {width,height} = this.initTextStyle;
        let divStyle = {
            width: width,
            height: height
        };
        if(style){
            divStyle = Object.assign(divStyle,style);
        }
        if(zIndex){
            divStyle = Object.assign(divStyle,{zIndex: zIndex});
        }
        let fontStyle = fontUtility.trimFontType(fontType);
        return <div style={divStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            {
                zIndex || !textValue ? <Input type="textarea" value={textValue} style={fontStyle}
                                onChange={this.handleTextareaChange.bind(this)}/> :
                    <span className="v-text-span" style={fontStyle}>{textValue}</span>
            }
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
        let initStyle = this.initTextStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }
}

module.exports = TextControl;