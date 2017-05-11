/**
 * Created by benyue.liu on 2017/5/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as fontUtility from '../utilities/fontUtility';
const fontFamilyList = fontUtility.fontFamilies;
import {Select} from 'antd';
const Option = Select.Option;

class FontFamilySelect extends Component {

    render(){
        const {value,lang} = this.props;
        let options = [];
        fontFamilyList.forEach((family,index) => {
            let familyStyle = {
                fontFamily: family.value
            };
            let familyItem = <Option key={index} value={family.value} name={family.name}><span style={familyStyle}>{family.name}</span></Option>;
            options.push(familyItem);
        });
        return (
            <Select value={value} onChange={this.handleSelectFamilyChange.bind(this)} showSearch
                    filterOption={(input, option) => option.props.name.indexOf(input) >= 0}
                    optionFilterProp="children" notFoundContent={lang.noSearchedData}>
                {options}
            </Select>
        )
    }

    handleSelectFamilyChange(value){
        const {onChange} = this.props;
        onChange && onChange(value);
    }
}

export default reduxUtility.connectComponent({
    component: FontFamilySelect,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});