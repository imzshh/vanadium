/**
 * Created by benyue.liu on 2016/8/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as fontUtility from '../utilities/fontUtility';
import {Input,message} from 'antd';
const fontFamilyList = fontUtility.fontFamilies;
class PointNoteBox extends Component {
    render(){
        const {style,text,fontName} = this.props;
        let fontFamily = 'normal';
        fontFamilyList.forEach(list => {
            if(list.name == fontName){
                fontFamily = list.value;
            }
        });
        let fontStyle = fontUtility.trimFontStyle(style.fontStyle);
        let newStyle = Object.assign(style,fontStyle,{fontFamily:fontFamily});
        return (
            <div style={newStyle}>
                {text}
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: PointNoteBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});