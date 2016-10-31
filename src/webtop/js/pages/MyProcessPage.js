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

class MyProcessPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            searchValue: ''
        };
    }

    render(){
        const {lang,myIssues} = this.props;
        const {searchValue} = this.state;
        const tableStyle = {
            height: `calc(100vh - 250px)`,
            minHeight: 300
        };
        return (
            <div>
                <div className="v-search-div">
                    <div className="v-search-input">
                        <Input placeholder={lang.query} style={{width: 200}} value={searchValue} onChange={this.handleSearchValueChange.bind(this)}/>
                    </div>
                </div>
                <IssueProcessTable data={myIssues} style={tableStyle} onRowClick={this.handleGetRowData.bind(this)} cancel={true}>

                </IssueProcessTable>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {myIssues,listMyIssuesRequest} = this.props;
        if(!myIssues || !myIssues.length){
            listMyIssuesRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleGetRowData(data){
        if(data && data.key){
            const {shopId} = this.props.params;
            const url = `/shops/${shopId}/PSProcess/issueList/myProcess/${data.key}`;
            this.context.router.push(url);
        }
    }

    handleSearchValueChange(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    // getMyIssueList() {
    //     issueApi.listMyIssue().then(({request,body}) => {
    //         if(this.isMountedFlag){
    //             this.setState({
    //                 issues: body.issues
    //             });
    //         }
    //     }).catch(err => {
    //         if(this.isMountedFlag){
    //             this.props.setError(err);
    //         }
    //     });
    // }
}

MyProcessPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: MyProcessPage,
    stateProps: [
        'lang',
        'appState',
        'myIssues'
    ],
    actionProps: [
        'setError',
        'listMyIssuesRequest'
    ]
});