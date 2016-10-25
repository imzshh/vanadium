/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Steps,Button,message} from 'antd';
const Step = Steps.Step;

class MyProcessPage extends Component {

    render(){
        const {lang} = this.props;
        return (
            <div>
                my process
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: MyProcessPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
    ]
});