/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Steps,Button,Input,Collapse,message} from 'antd';
const Step = Steps.Step;
const Panel = Collapse.Panel;

import IssueListSection from '../pages/IssueListSection';
import IssueProcessTable from '../components/IssueProcessTable';
import IssueProcessSearchForm from '../components/IssueProcessSearchForm';
import * as issueApi from '../apis/issueApi';

class CaseLibraryPage extends Component {
    render(){
        return (
            <div className="v-ps-table-content" style={{padding: '0 10px'}}>
                <IssueListSection group="archived" />
            </div>
        )
    }
}

CaseLibraryPage.contextTypes = {
};

export default reduxUtility.connectComponent({
    component: CaseLibraryPage,
    stateProps: [
    ],
    actionProps: [
    ]
});