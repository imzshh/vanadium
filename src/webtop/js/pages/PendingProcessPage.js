/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Steps,Button,message} from 'antd';
const Step = Steps.Step;

class PendingProcessPage extends Component {

    render(){
        const {lang} = this.props;
        return (
            <div>
                待处理流程
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: PendingProcessPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
    ]
});