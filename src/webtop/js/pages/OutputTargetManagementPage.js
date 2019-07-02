/**
 * Created by jianglei on 2019/7/2.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
class OutputTargetManagementPage extends Component {
    render() {
        return <div>OutputTargetManagementPage</div>
    }
}

OutputTargetManagementPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: OutputTargetManagementPage,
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