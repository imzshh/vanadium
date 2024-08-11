/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import IssueProcessTable from '../components/IssueProcessTable';
import IssueProcessSearchForm from '../components/IssueProcessSearchForm';

import * as issueApi from '../apis/issueApi';

class IssueListSection extends Component {
    constructor(props) {
        super(props);
        this.state = {
            pageSize: 20,
            showType: null,
            issues: null,
            isLoading: false,
        };
    }

    render() {
        const { showType, pageNum, pageSize, totalCount, issues, isLoading } = this.state;
        const tableStyle = {
            height: `calc(100vh - 280px)`,
            minHeight: 300,
        };
        if (showType == 'advanced') {
            tableStyle.height = `calc(100vh - 410px)`;
        }
        return (
            <div className="v-ps-table-content">
                <IssueProcessSearchForm
                    onCommonSearch={this.handleCommonSearchIssueProcess.bind(this)}
                    onShowType={this.handleGetShowTypeChange.bind(this)}
                    onAdvancedSearch={this.handleAdvancedSearchIssueProcess.bind(this)}
                />
                <IssueProcessTable
                    data={issues}
                    style={tableStyle}
                    onRowClick={this.handleGetRowData.bind(this)}
                    isLoading={isLoading}
                    pageNum={pageNum}
                    totalCount={totalCount}
                    pageSize={pageSize}
                    onPagenationChange={this.handlePagenationChange.bind(this)}
                />
            </div>
        );
    }

    componentWillMount() {
        const { appState } = this.props;
        const isLite = webtop.isLiteApp(appState);
        if (isLite) {
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.queryIssueList(1);
    }

    componentDidUpdate(prevProps, prevState) {
        let originGroup = this.getIssueGroupFromProps(prevProps);
        let newGroup = this.getIssueGroupFromProps(this.props);
        if (originGroup != newGroup) {
            this.queryIssueList(1);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleGetShowTypeChange(value) {
        this.setState({
            showType: value,
        });
    }

    handleCommonSearchIssueProcess(value) {
        if (value) {
            const options = {
                queryType: 2,
                key: value,
            };
            this.listIssuesByFuzzyQuery(options);
        }
    }

    handleAdvancedSearchIssueProcess(values) {
        if (values) {
            const options = {
                queryType: 2,
                queryCondition: values,
            };
            this.listIssuesByAdvancedSearch(options);
        }
    }

    handlePagenationChange(pageNum, pageSize) {
        this.setState(
            {
                pageNum: pageNum,
            },
            () => {
                this.queryIssueList(pageNum);
            },
        );
    }

    handleGetRowData(data) {
        if (data && data.key) {
            const url = `/PSProcess/issues/${data.key}`;
            this.context.router.push(url);
        }
    }

    getIssueGroupFromProps(props) {
        let { group } = props;
        if (group) {
            return group;
        }

        group = props.routes[this.props.routes.length - 1].path;
        if (group == 'my-participated') {
            group = 'myParticipated';
        } else if (group == 'my-pending') {
            group = 'myPending';
        }

        return group;
    }

    queryIssueList(pageNum) {
        let group = this.getIssueGroupFromProps(this.props);
        let { pageSize } = this.state;

        let listIssuesOption = {
            group,
            pageNum,
            pageSize,
        };

        this.setState(
            {
                isLoading: true,
            },
            () => {
                this.listIssuesRequest(listIssuesOption);
            },
        );
    }

    listIssuesRequest(listIssuesOption) {
        issueApi
            .listIssues(listIssuesOption)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                        issues: body.issues.list,
                        pageNum: body.issues.pageNum,
                        totalCount: body.issues.totalCount,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    listIssuesByFuzzyQuery(options) {
        this.setState(
            {
                isLoading: true,
            },
            () => {
                issueApi
                    .listIssueByFuzzyQuery(options)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                                issues: body.issues,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }

    listIssuesByAdvancedSearch(options) {
        this.setState(
            {
                isLoading: true,
            },
            () => {
                issueApi
                    .listIssueByAdvancedSearch(options)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                                issues: body.issues,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }
}

IssueListSection.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: IssueListSection,
    stateProps: ['lang', 'appState'],
    actionProps: ['setError'],
});
