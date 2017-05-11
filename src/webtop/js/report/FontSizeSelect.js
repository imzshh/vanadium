/**
 * Created by benyue.liu on 2017/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as fontUtility from '../utilities/fontUtility';
const fontSizeList = fontUtility.fontSizes;
import {Select} from 'antd';
const Option = Select.Option;

class FontSizeSelect extends Component {

    render(){
        const {value,lang} = this.props;
        let options = [];
        fontSizeList.forEach((size,index) => {
            let fontSize = {
                fontSize: size.value
            };
            let fontSizeItem = <Option key={index} value={size.value+''} name={size.name}><span style={fontSize}>{size.name}</span></Option>;
            options.push(fontSizeItem);
        });
        const size = value || value === 0 ? value + '' : value;
        return (
            <Select value={size} onChange={this.handleSelectFontSizeChange.bind(this)} showSearch
                    filterOption={(input, option) => option.props.name.indexOf(input) >= 0}
                    optionFilterProp="children" notFoundContent={lang.noSearchedData}>
                {options}
            </Select>
        )
    }

    handleSelectFontSizeChange(value){
        const {onChange} = this.props;
        value = value ? parseInt(value,10) : value;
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