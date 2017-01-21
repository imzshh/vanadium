/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Steps,Button,Input,Collapse,message} from 'antd';
const Step = Steps.Step;
const Panel = Collapse.Panel;

import IssueProcessTable from '../components/IssueProcessTable';
import IssueProcessSearchForm from '../components/IssueProcessSearchForm';
import * as issueApi from '../apis/issueApi';

class CaseLibraryPage extends Component {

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
            height: `calc(100vh - 230px)`,
            minHeight: 300
        };
        if(showType == 'advanced'){
            tableStyle.height = `calc(100vh - 360px)`;
        }
        return (
            <div className="v-ps-table-content" style={{padding: '0 10px'}}>
                <IssueProcessSearchForm cancelState={true} onCommonSearch={this.handleCommonSearchIssueProcess.bind(this)} onShowType={this.handleGetShowTypeChange.bind(this)}
                                        onAdvancedSearch={this.handleAdvancedSearchIssueProcess.bind(this)}/>
                <IssueProcessTable data={issues} style={tableStyle} onRowClick={this.handleGetRowData.bind(this)}>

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
        this.getIssueLibraryList();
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
                queryType: 8,
                key: value
            };
            this.listIssuesByFuzzyQuery(options);
        }
    }

    handleAdvancedSearchIssueProcess(values){
        if(values){
            values.state = 1024;
            const options = {
                queryType: 8,
                queryCondition: values
            };
            this.listIssuesByAdvancedSearch(options);
        }
    }

    handleGetRowData(data){
        if(data && data.key){
            const url = `/PSProcess/caseLibrary/${data.key}`;
            this.context.router.push(url);
        }
    }

    getIssueLibraryList() {
        issueApi.listArchivedIssue().then(({request,body}) => {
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

CaseLibraryPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CaseLibraryPage,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});