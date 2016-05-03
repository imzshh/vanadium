import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class TopNav extends Component {

    render() {
        return (
            <div className="ant-layout-header">
                <div className="ant-layout-logo">imars</div>
            </div>
        )
    }
}

TopNav.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: TopNav,
    stateProps: [
        'appState',
        'lang',
    ],
    actionProps: [
    ]
});