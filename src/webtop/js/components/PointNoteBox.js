/**
 * Created by benyue.liu on 2016/8/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Input,message} from 'antd';
const fontFamilyList = [{value: 'normal',name: '默认'},{value:'SimSun',name: '宋体'},{value:'SimHei',name: '黑体'},{value:'Microsoft YaHei',name:'微软雅黑'},{value:'Microsoft JhengHei',name:'微软正黑体'},
    {value:'NSimSun',name:'新宋体'},{value:'DFKai-SB',name:'标楷体'},{value:'FangSong',name:'仿宋'},{value:'KaiTi',name:'楷体'},
    {value:'FangSong_GB2312',name: '仿宋_GB2312'},{value:'KaiTi_GB2312',name: '楷体_GB2312'}];
class PointNoteBox extends Component {
    render(){
        const {style,text,fontName} = this.props;
        let fontFamily = 'normal';
        fontFamilyList.forEach(list => {
            if(list.name == fontName){
                fontFamily = list.value;
            }
        });
        let fontStyle = this.trimFontStyle(style.fontStyle);
        let newStyle = Object.assign(style,fontStyle,{fontFamily:fontFamily});
        return (
            <div style={newStyle}>
                {text}
            </div>
        )
    }

    trimFontStyle(fontStyle){
        let newStyle = {
            fontStyle: 'normal',
        };
        if((fontStyle & 1) == 1){
            newStyle.fontWeight = 'bold';
        }
        if((fontStyle & 2) == 2){
            newStyle.fontStyle = 'italic';
        }
        if((fontStyle & 3) == 3){
            newStyle.fontWeight = 'bold';
            newStyle.fontStyle = 'oblique';
        }
        if((fontStyle & 4) == 4){
            newStyle.textDecoration = 'underline';
        }
        if((fontStyle & 8) == 8){
            newStyle.textDecoration = 'line-through';
        }
        if((fontStyle & 4) == 4 && (fontStyle & 8) == 8){
            newStyle.textDecoration = 'line-through underline';
        }
        return newStyle;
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