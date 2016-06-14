/**
 * Created by Administrator on 2016/6/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row,Col,message} from 'antd';

import Launchpad from '../components/Launchpad';

class LaunchpadPage extends Component {

    render(){
        const array = [{name:'懂数',url:'/app/v1/#/tendency'},{name:'登陆',url:'/app/v1/#/signin'}];
        return (
            <div style={{marginTop: '100px'}}>
                <Launchpad data={array}></Launchpad>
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