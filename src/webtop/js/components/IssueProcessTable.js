/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';
import * as jsonUtility from '../utilities/jsonUtility';
import DateTime from '../utilities/DateTime';
import { Table, Spin, Tooltip, Input, Modal, message } from 'antd';

import * as issueApi from '../apis/issueApi';
import IssueState from '../utilities/ProblemResolveIssueState';

class IssueProcessTable extends Component {
    constructor(props) {
        super(props);
        this.state = {
            dataSource: [],
            filteredInfo: null,
        };
    }

    render() {
        const { lang, style, data, pageSize, totalCount, pageNum, isLoading } = this.props;
        const { dataSource, filteredInfo } = this.state;
        let tableStyle = {
            height: 400,
        };
        if (style && style instanceof Object) {
            tableStyle = Object.assign({}, tableStyle, style);
        }
        const columns = [
            {
                title: '#',
                dataIndex: 'id',
                width: '50px',
            },
            {
                title: lang.title,
                dataIndex: 'title',
                render: (item, data, index) => {
                    return data.title ? (
                        <Tooltip title={data.title}>
                            <span className="v-text-overflow" style={{ width: '105px' }}>
                                {data.title}
                            </span>
                        </Tooltip>
                    ) : (
                        ''
                    );
                },
                width: '130px',
            },
            {
                title: lang.type,
                dataIndex: 'type',
                width: '80px',
            },
            {
                title: lang.state,
                dataIndex: 'state',
                width: '80px',
            },
            {
                title: lang.part,
                dataIndex: 'part',
                render: (item, data, index) => {
                    return data.part ? (
                        <Tooltip title={data.part}>
                            <span className="v-text-overflow" style={{ width: '55px' }}>
                                {data.part}
                            </span>
                        </Tooltip>
                    ) : (
                        ''
                    );
                },
                width: '80px',
            },
            {
                title: lang.shop,
                dataIndex: 'shopName',
                render: (item, data, index) => {
                    return data.shopName ? (
                        <Tooltip title={data.shopName}>
                            <span className="v-text-overflow" style={{ width: '55px' }}>
                                {data.shopName}
                            </span>
                        </Tooltip>
                    ) : (
                        ''
                    );
                },
                width: '80px',
            },
            {
                title: lang.raisePerson,
                dataIndex: 'raisePerson',
                width: '80px',
            },
            {
                title: lang.distributePerson,
                dataIndex: 'distributePerson',
                width: '80px',
            },
            {
                title: lang.analyzePerson,
                dataIndex: 'analyzePerson',
                width: '80px',
            },
            {
                title: lang.solvePerson,
                dataIndex: 'solvePerson',
                width: '80px',
            },
            {
                title: lang.verifyPerson,
                dataIndex: 'verifyPerson',
                width: '80px',
            },
            {
                title: lang.raiseTime,
                dataIndex: 'startedAt',
                width: '150px',
            },
            {
                title: lang.updateTime,
                dataIndex: 'updatedAt',
                width: '150px',
            },
            {
                title: lang.completedAt,
                dataIndex: 'finishedAt',
                width: '150px',
            },
        ];
        const pagination = {
            pageSize: pageSize || 50,
            current: pageNum,
            total: totalCount || 0,
            onChange: this.props.onPagenationChange && this.props.onPagenationChange.bind(this),
        };
        let tableParams = {
            columns: columns,
            dataSource: [],
            scroll: { x: 1320 },
        };
        if (dataSource) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                bodyStyle: tableStyle,
                scroll: { x: 1320, y: tableStyle.height },
                pagination: pagination,
            };
        }
        let tableHtmlStyle = '',
            spinHtmlStyle = 'v-hide-div';
        if (isLoading) {
            tableHtmlStyle = 'v-hide-div';
            spinHtmlStyle = 'v-init-loading';
        }
        return (
            <div>
                <div className={tableHtmlStyle}>
                    <Table
                        size="middle"
                        {...tableParams}
                        onChange={this.handleFilteredValueChange.bind(this)}
                        onRowClick={this.handleSelectIssueProcessClick.bind(this)}
                    ></Table>
                </div>
                <div className={spinHtmlStyle}>
                    <Spin /> {lang.pleaseWaitLoadingData}
                </div>
            </div>
        );
    }

    componentWillMount() {
        const { data } = this.props;
        if (data) {
            this.initTableDataSource(data);
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps) {
        const { data } = nextProps;
        if (data != this.props.data) {
            this.initTableDataSource(data);
        }
    }

    initTableDataSource(data) {
        let dataSource = [];
        if (data && data.length) {
            data.forEach((item, index) => {
                const startedAt = item.startedAt ? DateTime.parse(item.startedAt).toString() : item.startedAt;
                const updatedAt = item.updatedAt ? DateTime.parse(item.updatedAt).toString() : item.updatedAt;
                const finishedAt = item.finishedAt ? DateTime.parse(item.finishedAt).toString() : item.finishedAt;
                const issueObj = {
                    id: item.id,
                    key: item.id,
                    title: item.title,
                    startedAt: startedAt,
                    updatedAt: updatedAt,
                    finishedAt: finishedAt,
                    state: this.setStateDescribe(item.state),
                };
                let detail = item.detail;
                if (detail && typeUtility.isString(detail)) {
                    detail = jsonUtility.parse(detail);
                    if (detail.parts && typeUtility.isString(detail.parts)) {
                        detail.parts = jsonUtility.parse(detail.parts);
                    }
                }
                if (detail) {
                    const { partNames, shopName } = this.getShopNameAndPartNamesByIds(detail.shopId, detail.parts);
                    issueObj.raisePerson = this.getOperatorNameByUserId(detail.raisePersonId);
                    issueObj.distributePerson = this.getOperatorNameByUserId(detail.distributePersonId);
                    issueObj.analyzePerson = this.getOperatorNameByUserId(detail.analyzePersonId);
                    issueObj.solvePerson = this.getOperatorNameByUserId(detail.solvePersonId);
                    issueObj.verifyPerson = this.getOperatorNameByUserId(detail.verifyPersonId);
                    issueObj.type = detail.issueType;
                    issueObj.shopName = detail.shopName;
                    issueObj.part = partNames && partNames.length ? partNames.join(',') : '';
                }
                dataSource.push(issueObj);
            });
        }
        this.setState({
            dataSource: dataSource,
        });
    }

    handleSelectIssueProcessClick(data) {
        const { onRowClick } = this.props;
        if (onRowClick) {
            onRowClick(data);
        }
    }

    handleFilteredValueChange(pagination, filters, sorter) {
        this.setState({
            filteredInfo: filters,
        });
    }

    getOperatorNameByUserId(userId) {
        const { users } = this.props;
        let operatorName = '';
        if (userId && users && users.count()) {
            users.map((user) => {
                if (userId == user.get('id')) {
                    operatorName = user.get('account');
                }
            });
        }
        return operatorName;
    }

    getShopNameAndPartNamesByIds(shopId, parts) {
        const { groups } = this.props;
        if (!groups || !groups.count()) {
            return [];
        }
        let partNames = [],
            shopName = '',
            self = this;
        function trimParts(groups) {
            groups.forEach((group) => {
                const type = group.get('type'),
                    id = group.get('id'),
                    subGroups = group.get('subGroups');
                if (type == 'shop' && shopId == id) {
                    shopName = group.get('code');
                }
                if (type == 'part' && self.isExistPart(parts, id)) {
                    partNames.push(group.get('code'));
                }
                if (subGroups) {
                    trimParts(subGroups);
                }
            });
        }
        trimParts(groups);
        return { partNames, shopName };
    }

    isExistPart(parts, partId) {
        let isExist = false;
        if (!parts || !parts.length || !partId) {
            return isExist;
        }
        parts.forEach((part) => {
            if (part.id == partId) {
                isExist = true;
            }
        });
        return isExist;
    }

    setStateDescribe(state) {
        const stateLangNameMap = {
            [IssueState.Raising]: 'raising',
            [IssueState.Distributing]: 'distributing',
            [IssueState.Analyzing]: 'analyzing',
            [IssueState.Solving]: 'solving',
            [IssueState.Verifying]: 'verifying',
            [IssueState.Resolved]: 'resolved',
            [IssueState.Archived]: 'archived',
            [IssueState.Canceled]: 'canceled',
        };
        const { lang } = this.props;

        let langName = stateLangNameMap[state];
        if (!langName) {
            langName = 'raising';
        }

        return lang[langName];
    }
}

export default reduxUtility.connectComponent({
    component: IssueProcessTable,
    stateProps: ['lang', 'users', 'appState', 'groups'],
    actionProps: [],
});
