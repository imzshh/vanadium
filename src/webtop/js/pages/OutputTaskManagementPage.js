/**
 * Created by jianglei on 2019/7/2.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
class OutputTaskManagementPage extends Component { 

    render(){
        return <div>OutputTaskManagementPage</div>
    }
}

OutputTaskManagementPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: OutputTaskManagementPage,
    stateProps: [
        'appState',
        'lang',
        'parts',
        'plants'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
    ]
});