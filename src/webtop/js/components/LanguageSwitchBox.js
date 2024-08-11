/**
 * Created by benyue.liu on 2017/3/20.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Select, Menu } from 'antd';
const Option = Select.Option;
const SubMenu = Menu.SubMenu;
import moment from 'moment';
import 'moment/locale/zh-cn';

class LanguageSwitchBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            langType: 'language-chinese',
        };
    }

    render() {
        const { lang, type } = this.props;
        const { langType } = this.state;
        if (type == 'menu') {
            return (
                <div className="v-language-switch-menu">
                    <Menu selectedKeys={[langType]} mode="horizontal" className="v-navMenu-li-border" onSelect={this.handleSwitchLanguageChange.bind(this)}>
                        <SubMenu title={lang.languageSwitch}>
                            <Menu.Item key="language-chinese">中文</Menu.Item>
                            <Menu.Item key="language-english">English</Menu.Item>
                        </SubMenu>
                    </Menu>
                </div>
            );
        }
        return (
            <Select value={langType} onChange={this.handleSwitchLanguageChange.bind(this)} className="v-language-switch-select">
                <Option value="language-chinese">中文</Option>
                <Option value="language-english">English</Option>
            </Select>
        );
    }

    componentWillMount() {
        const { languageTypeSwitch } = this.props;
        let lang = webtopUtility.getLocalStorageItem('languageTypeStorage');
        let localeValue = 'zh-cn';
        if (lang == 'language-english') {
            localeValue = 'en';
        }
        lang &&
            this.setState(
                {
                    langType: lang,
                },
                () => {
                    moment.locale(localeValue);
                    languageTypeSwitch && languageTypeSwitch(lang);
                },
            );
    }

    handleSwitchLanguageChange(value) {
        const { type } = this.props;
        let selectedValue = value;
        let localeValue = 'zh-cn';
        if (type == 'menu') {
            selectedValue = value.key;
        }
        if (selectedValue == 'language-english') {
            localeValue = 'en';
        }
        this.setState(
            {
                langType: selectedValue,
            },
            () => {
                moment.locale(localeValue);
                const { languageTypeSwitch } = this.props;
                languageTypeSwitch && languageTypeSwitch(selectedValue);
            },
        );
    }
}

export default reduxUtility.connectComponent({
    component: LanguageSwitchBox,
    stateProps: ['lang'],
    actionProps: ['languageTypeSwitch'],
});
