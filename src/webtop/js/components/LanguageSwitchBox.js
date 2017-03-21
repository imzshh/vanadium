/**
 * Created by benyue.liu on 2017/3/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Select} from 'antd';
const Option = Select.Option;

class LanguageSwitchBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            langType: 'language-chinese'
        };
    }

    render(){
        const {lang} = this.props;
        const {langType} = this.state;
        return (
            <Select value={langType} onChange={this.handleSwitchLanguageChange.bind(this)} className='v-language-switch-select'>
                <Option value='language-chinese'>{lang.langZHCN}</Option>
                <Option value='language-english'>{lang.langEnglish}</Option>
            </Select>
        )
    }

    handleSwitchLanguageChange(value){
        this.setState({
            langType: value
        },() => {
            const {languageTypeSwitch} = this.props;
            languageTypeSwitch && languageTypeSwitch(value);
        });
    }
}

export default reduxUtility.connectComponent({
    component: LanguageSwitchBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'languageTypeSwitch'
    ]
});