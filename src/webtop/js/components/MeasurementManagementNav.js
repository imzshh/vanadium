import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class MeasurementManagementNav extends Component {

    render() {
        return (
            <div className="v-left-nav">
                <ul>
                    <li><a href="">趋势图</a></li>
                </ul>
            </div>
        )
    }
}

TopNav.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: MeasurementManagementNav,
    stateProps: [
        'appState',
        'lang',
    ],
    actionProps: [
    ]
});