/**
 * Created by benyue.liu on 2016/10/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Steps,Button,Input,Collapse,message} from 'antd';
const Step = Steps.Step;
const Panel = Collapse.Panel;

import IssueProcessTable from '../components/IssueProcessTable';
import IssueProcessSearchForm from '../components/IssueProcessSearchForm';
import * as issueApi from '../apis/issueApi';

class AllIssueProcessPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            showType: null,
            issues: null
        };
    }

    render(){
        const {lang} = this.props;
        const {showType,issues} = this.state;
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
                <IssueProcessTable data={issues} style={tableStyle} onRowClick={this.handleGetRowData.bind(this)} cancel={true}>

                </IssueProcessTable>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtop.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getMyIssueList();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleGetShowTypeChange(value){
        this.setState({
            showType: value
        });
    }

    handleCommonSearchIssueProcess(value){
        if(value){
            const options = {
                queryType: 4,
                key: value
            };
            this.listIssuesByFuzzyQuery(options);
        }
    }

    handleAdvancedSearchIssueProcess(values){
        if(values){
            const options = {
                queryType: 4,
                queryCondition: values
            };
            this.listIssuesByAdvancedSearch(options);
        }
    }

    handleGetRowData(data){
        if(data && data.key){
            const url = `/PSProcess/issueList/allIssueProcess/${data.key}`;
            this.context.router.push(url);
        }
    }

    getMyIssueList() {
        issueApi.listUncompletedIssue().then(({request,body}) => {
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

    listIssuesByFuzzyQuery(options){
        issueApi.listIssueByFuzzyQuery(options).then(({request,body}) => {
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

    listIssuesByAdvancedSearch(options){
        issueApi.listIssueByAdvancedSearch(options).then(({request,body}) => {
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

AllIssueProcessPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: AllIssueProcessPage,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});