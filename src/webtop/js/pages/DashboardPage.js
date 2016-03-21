import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class DashboardPage extends Component {
  render() {
    return (
      <div className="v-main">
        Not implemented yet.
      </div>
    )
  }

  componentDidMount() {
    this.context.history.replaceState(null, '/internalAccounts');
  }
}

DashboardPage.contextTypes = {
  history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
  component: DashboardPage,
  stateProps: [
  ],
  actionProps: [
  ]
});