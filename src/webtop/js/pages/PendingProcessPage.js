/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Steps,Button,Input,message} from 'antd';
const Step = Steps.Step;

import IssueProcessTable from '../components/IssueProcessTable';

class PendingProcessPage extends Component {

    render(){
        const {lang} = this.props;
        return (
            <div>
                <div className="v-search-div">
                    <div className="v-search-input">
                        <Input placeholder={lang.query} style={{width: 200}}/>
                    </div>
                </div>
                <IssueProcessTable>

                </IssueProcessTable>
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