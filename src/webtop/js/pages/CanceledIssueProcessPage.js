/**
 * Created by benyue.liu on 2016/11/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Steps,Button,Collapse,Input,message} from 'antd';
const Step = Steps.Step;
const Panel = Collapse.Panel;

import IssueProcessTable from '../components/IssueProcessTable';
import IssueProcessSearchForm from '../components/IssueProcessSearchForm';
import * as issueApi from '../apis/issueApi';

class CanceledIssueProcessPage extends Component {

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
                <IssueProcessSearchForm cancelState={true} onCommonSearch={this.handleCommonSearchIssueProcess.bind(this)} onShowType={this.handleGetShowTypeChange.bind(this)}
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
        this.getCanceledIssueList();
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
                queryType: 2,
                key: value
            };
            this.listIssuesByFuzzyQuery(options);
        }
    }

    handleAdvancedSearchIssueProcess(values){
        if(values){
            values.state = 2048;
            const options = {
                queryType: 2,
                queryCondition: values
            };
            this.listIssuesByAdvancedSearch(options);
        }
    }

    handleGetRowData(data){
        if(data && data.key){
            const url = `/PSProcess/issueList/canceledProcess/${data.key}`;
            this.context.router.push(url);
        }
    }

    getCanceledIssueList() {
        issueApi.listCanceledIssue().then(({request,body}) => {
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

CanceledIssueProcessPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CanceledIssueProcessPage,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});