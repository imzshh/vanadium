import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

class TopNav extends Component {
    render() {
        const {lang} = this.props;
        return (
            <div className="v-top-nav">
                <div className="v-logo">iDAS</div>
                <ul className="v-account-nav-list">
                    <li><Link to="/admin">{lang.managements}</Link></li>
                    <li><Link to="/signout">{lang.signout}</Link></li>
                </ul>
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