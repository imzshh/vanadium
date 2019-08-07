/**
 * Created by jianglei on 2019/7/2.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';

import { Menu, Tooltip, message, Form, Input, Modal, Table, Button, Tabs } from "antd";
const confirm = Modal.confirm;
const { TabPane } = Tabs;

import OutputTargetManagementPage from '../pages/OutputTargetManagementPage';
import OutputTaskManagementPage from '../pages/OutputTaskManagementPage';

import * as outputApi from "../apis/outputApi";

class OutputManagementPage extends Component {

    constructor(props) {
        super(props);
        this.state = {

        }
    }

    render() {
        const { lang } = this.props;


        return (
            <div className="v-normal-page-container">
                <div className="v-project-reportCatalog-nav">
                    <Menu onClick={this.handleSelectCompentent.bind(this)}>
                        <Menu.Item key="1">{lang.plantManagement}</Menu.Item>
                        <Menu.Item key="2">{lang.taskManagement}</Menu.Item>
                    </Menu>
                </div>
                <div className="v-project-reportCatalog-content v-reportCatalog-container">
                    <OutputTargetManagementPage></OutputTargetManagementPage>
                    <OutputTaskManagementPage></OutputTaskManagementPage>
                </div>
            </div>
        )
    }

    handleSelectCompentent() {
        console.log(1)
    }

}

OutputManagementPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: OutputManagementPage,
    stateProps: [
        'lang',
        'parts',
        'projects',
        'plants',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});