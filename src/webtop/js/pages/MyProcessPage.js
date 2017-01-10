/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Button,Input,message} from 'antd';

import IssueProcessTable from '../components/IssueProcessTable';
import IssueProcessSearchForm from '../components/IssueProcessSearchForm';

class MyProcessPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            showType: null
        };
    }

    render(){
        const {lang,pendingIssues} = this.props;
        const {showType} = this.state;
        const tableStyle = {
            height: `calc(100vh - 300px)`,
            minHeight: 300
        };
        if(showType == 'advanced'){
            tableStyle.height = `calc(100vh - 430px)`;
        }
        return (
            <div className="v-ps-table-content">
                <IssueProcessSearchForm onCommonSearch={this.handleCommonSearchIssueProcess.bind(this)} onShowType={this.handleGetShowTypeChange.bind(this)}
                                        onAdvancedSearch={this.handleAdvancedSearchIssueProcess.bind(this)}/>
                <IssueProcessTable data={pendingIssues} style={tableStyle} onRowClick={this.handleGetRowData.bind(this)} cancel={true}>

                </IssueProcessTable>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {listPendingIssuesRequest} = this.props;
        listPendingIssuesRequest();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleGetRowData(data){
        if(data && data.key){
            const url = `/PSProcess/issueList/myProcess/${data.key}`;
            this.context.router.push(url);
        }
    }

    handleGetShowTypeChange(value){
        this.setState({
            showType: value
        });
    }

    handleCommonSearchIssueProcess(value){
        const {listPendingIssuesByFuzzyQuery} = this.props;
        if(value){
            const options = {
                queryType: 1,
                key: value
            };
            listPendingIssuesByFuzzyQuery(options);
        }
    }

    handleAdvancedSearchIssueProcess(values){
        const {listPendingIssuesByAdvancedSearch} = this.props;
        if(values){
            const options = {
                queryType: 1,
                queryCondition: values
            };
            listPendingIssuesByAdvancedSearch(options);
        }
    }
}

MyProcessPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: MyProcessPage,
    stateProps: [
        'lang',
        'appState',
        'pendingIssues'
    ],
    actionProps: [
        'setError',
        'listPendingIssuesRequest',
        'listPendingIssuesByAdvancedSearch',
        'listPendingIssuesByFuzzyQuery'
    ]
});