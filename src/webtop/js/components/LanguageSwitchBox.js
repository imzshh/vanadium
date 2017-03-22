/**
 * Created by benyue.liu on 2017/3/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Select,Menu} from 'antd';
const Option = Select.Option;
const SubMenu = Menu.SubMenu;

class LanguageSwitchBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            langType: 'language-chinese'
        };
    }

    render(){
        const {lang,type} = this.props;
        const {langType} = this.state;
        if(type == 'menu'){
            return (
                <div className='v-language-switch-menu'>
                    <Menu selectedKeys={[langType]} mode="horizontal" className='v-navMenu-li-border'
                          onSelect={this.handleSwitchLanguageChange.bind(this)}>
                        <SubMenu title={lang.languageSwitch}>
                            <Menu.Item key='language-chinese'>{lang.langZHCN}</Menu.Item>
                            <Menu.Item key='language-english'>{lang.langEnglish}</Menu.Item>
                        </SubMenu>
                    </Menu>
                </div>
            )
        }
        return (
            <Select value={langType} onChange={this.handleSwitchLanguageChange.bind(this)} className='v-language-switch-select'>
                <Option value='language-chinese'>{lang.langZHCN}</Option>
                <Option value='language-english'>{lang.langEnglish}</Option>
            </Select>
        )
    }

    componentWillMount(){
        const {languageTypeSwitch} = this.props;
        let lang = webtopUtility.getLocalStorageItem('languageTypeStorage');
        lang && this.setState({
            langType: lang
        },() => {
            languageTypeSwitch && languageTypeSwitch(lang);
        });
    }

    handleSwitchLanguageChange(value){
        const {type} = this.props;
        let selectedValue = value;
       if(type == 'menu'){
           selectedValue = value.key;
       }
        this.setState({
            langType: selectedValue
        },() => {
            const {languageTypeSwitch} = this.props;
            languageTypeSwitch && languageTypeSwitch(selectedValue);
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