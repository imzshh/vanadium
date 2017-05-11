/**
 * Created by benyue.liu on 2017/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
const fontStyleList = [{name:'常规',value: 'normal'},{name:'粗体',value: 'bold'},{name:'斜体',value: 'italic'},{name:'粗偏斜体',value: 'bold italic'}];
import {Select} from 'antd';
const Option = Select.Option;

class FontSizeSelect extends Component {

    render(){
        const {value,lang} = this.props;
        let options = [];
        fontStyleList.forEach((font,index) => {
            let fontStyle = {
                fontStyle: font.value
            };
            if(font.value && font.value.indexOf('bold') > -1){
                fontStyle.fontWeight = 'bold';
            }
            if(font.value && font.value.indexOf('italic') > -1){
                fontStyle.fontStyle = 'italic';
            }
            let fontStyleItem = <Option key={index} value={font.value} name={font.name}><span style={fontStyle}>{font.name}</span></Option>;
            options.push(fontStyleItem);
        });
        return (
            <Select value={value || ''} onChange={this.handleSelectFontSizeChange.bind(this)} showSearch
                    filterOption={(input, option) => option.props.name.indexOf(input) >= 0}
                    optionFilterProp="children" notFoundContent={lang.noSearchedData}>
                {options}
            </Select>
        )
    }

    handleSelectFontSizeChange(value){
        const {onChange} = this.props;
        onChange && onChange(value);
    }
}

export default reduxUtility.connectComponent({
    component: FontSizeSelect,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});