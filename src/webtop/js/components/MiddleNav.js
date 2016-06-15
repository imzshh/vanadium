/**
 * Created by Administrator on 2016/6/15.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

class MiddleNav extends Component {
    render() {
        const {lang} = this.props;
        return (
            <div>

            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: MiddleNav,
    stateProps: [
        'appState',
        'lang'
    ],
    actionProps: [
    ]
});