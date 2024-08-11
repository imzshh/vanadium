import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import { Link } from 'react-router';

class SignoutPage extends Component {
    render() {
        return (
            <div className="imp-mini-page">
                {this.renderSignoutStatus()}
                {this.renderSigninActions()}
            </div>
        );
    }

    renderSignoutStatus() {
        const { lang } = this.props;
        const { currentUser } = this.props.appState;

        if (!currentUser) {
            return;
        }

        return <div>{lang.signOuting}</div>;
    }

    renderSigninActions() {
        const { lang } = this.props;
        const { currentUser } = this.props.appState;

        if (currentUser) {
            return;
        }

        return <Link to="/signin">{lang.login}</Link>;
    }

    componentDidMount() {
        const { currentUser } = this.props.appState;
        if (!currentUser) {
            this.context.router.push('/signin');
            return;
        }

        this.props.signoutRequest(() => {
            this.context.router.push('/signin');
        });
    }

    componentWillReceiveProps(nextProps) {
        const { currentUser } = nextProps.appState;
        if (!currentUser) {
        }
    }
}

SignoutPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: SignoutPage,
    stateProps: ['appState', 'lang'],
    actionProps: ['signoutRequest'],
});
