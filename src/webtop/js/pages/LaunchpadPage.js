/**
 * Created by Administrator on 2016/6/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import Launchpad from '../components/Launchpad';
import TopNav from '../components/TopNav';

class LaunchpadPage extends Component {

    render(){
        return (
        <div className="v-app-wrap">
            <TopNav/>
            <div className="v-main-container">
                <Launchpad></Launchpad>
                <div className="v-main-wrap">
                    {this.props.children}
                </div>
            </div>
        </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: LaunchpadPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
})