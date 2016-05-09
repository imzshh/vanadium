import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class TopNav extends Component {

    render() {
        return (
            <div className="v-top-nav">
                <div className="v-logo">iDAS</div>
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