import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';

class WebtopApp extends Component {
    render() {
        return <div>Webtop App</div>
    }

    componentWillMount() {
        const {children, currentUser} = this.props;
        const {history} = this.context;

        if (!currentUser) {
            history.pushState(null, '/signin');
            return;
        }

        if (!currentUser.id) {
            return;
        }

        if (!children) {
            history.pushState(null, '/dashboard');
            return;
        }
    }
}

WebtopApp.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: WebtopApp,
    stateProps: [
        'currentUser',
        'error',
        'lang'
    ],
    actionProps: [
        'clearError',
    ]
});
