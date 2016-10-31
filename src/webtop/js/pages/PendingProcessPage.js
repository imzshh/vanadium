/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Steps,Button,Input,message} from 'antd';
const Step = Steps.Step;

import IssueProcessTable from '../components/IssueProcessTable';
import * as issueApi from '../apis/issueApi';

class PendingProcessPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            searchValue: '',
            issues: null
        };
    }

    render(){
        const {lang} = this.props;
        const {searchValue,issues} = this.state;
        return (
            <div>
                <div className="v-search-div">
                    <div className="v-search-input">
                        <Input placeholder={lang.query} style={{width: 200}} value={searchValue} onChange={this.handleSearchValueChange.bind(this)}/>
                    </div>
                </div>
                <IssueProcessTable data={issues} onRowClick={this.handleGetRowData.bind(this)}>

                </IssueProcessTable>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getPendingIssueList();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSearchValueChange(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handleGetRowData(data){
        if(data && data.key){
            const {shopId} = this.props.params;
            const url = `/shops/${shopId}/PSProcess/issueList/pendingProcess/${data.key}`;
            this.context.router.push(url);
        }
    }

    getPendingIssueList() {
        issueApi.listPendingIssue().then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    issues: body.issues
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }
}

PendingProcessPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PendingProcessPage,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});