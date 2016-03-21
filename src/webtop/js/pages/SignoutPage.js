import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';

class SignoutPage extends Component {
  render() {
    return (
      <div className="imp-mini-page">
        {this.renderSignoutStatus()}
        {this.renderSigninActions()}
      </div>
    )
  }

  renderSignoutStatus() {
    const {currentUser} = this.props;

    if (!currentUser) {
      return;
    }

    return (
      <div>正在退出……</div>
    )
  }

  renderSigninActions() {
    const {currentUser} = this.props;

    if (currentUser) {
      return;
    }

    return (
      <Link to="/signin">登录</Link>
    )
  }

  componentDidMount() {
    const {currentUser} = this.props;
    if (!currentUser) {
      this.context.history.pushState(null, '/signin');
      return;
    }

    this.props.signoutRequest(() => {
      this.context.history.pushState(null, '/signin');
    });
  }

  componentWillReceiveProps(nextProps) {
    const currentUser = nextProps.currentUser || this.props.currentUser;
    if (!currentUser) {
    }
  }
}

SignoutPage.contextTypes = {
  history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
  component: SignoutPage,
  stateProps: [
    'currentUser',
    'lang'
  ],
  actionProps: [
    'signoutRequest'
  ]
});