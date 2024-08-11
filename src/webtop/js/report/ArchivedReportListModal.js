/**
 * Created by benyue.liu on 2017/7/10.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';

import ModalControl from '../components/ModalControl';
import DefaultContentPromptControl from './DefaultContentPromptControl';
import LoadingControl from './LoadingControl';
import { Link } from 'react-router';
import { Modal, Table } from 'antd';

import * as reportArchivesApi from '../apis/reportArchivesApi';
import * as webtopUtility from '../utilities/webtopUtility';

class ArchivedReportListModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportArchives: null,
            pageNum: 1,
            pageSize: 50,
            totalCount: 0,
            isLoading: false,
        };
    }

    render() {
        const { lang, visible, targetType, onOpen, state, appState, plants, parts } = this.props;
        const { pageNum, totalCount, pageSize, isLoading, reportArchives } = this.state;

        const pagination = {
            current: pageNum,
            pageSize: pageSize,
            total: totalCount,
            onChange: this.handlePageNumChange.bind(this),
        };

        const { partId } = this.props.params;
        const part = parts && parts.find((item) => item.get('id') == partId);

        const columns = [
            {
                title: lang.name,
                dataIndex: 'name',
                width: state != null ? '50%' : 180,
                render: (text, item) => {
                    const url = `/widgets/reportArchives/${item.id}`;
                    return (
                        <Link to={url} target={targetType || '_blank'}>
                            {text}
                        </Link>
                    );
                },
            },
            {
                title: lang.createdAt,
                dataIndex: 'createdAt',
                width: state != null ? '50%' : 220,
                render: (text, item) => {
                    return item.createdAt && DateTime.parse(item.createdAt).toString();
                },
            },
        ];

        if (webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'reportArchive', 'approve') && !(state != null)) {
            columns.push({
                title: lang.operation,
                dataIndex: 'state',
                width: 120,
                render: (text, item) => {
                    return item.state == 2 ? (
                        <span className="v-report-archives-link" onClick={() => this.handleReportArchiveApproveClick(item.id)}>
                            {lang.confirmToArchive}
                        </span>
                    ) : null;
                },
            });
        }

        let isShowPrompt = false;
        if (!isLoading && !pagination.total) {
            isShowPrompt = true;
        }

        return (
            <ModalControl visible={visible} title={lang.archivedReport} footer={false} onCancel={this.handleCancelArchivedReportListModal.bind(this)}>
                <div className="v-report-archives-list">
                    <LoadingControl isLoading={isLoading} />
                    <DefaultContentPromptControl isShow={isShowPrompt} title={lang.noData} />
                    {!isShowPrompt && (
                        <Table
                            size="middle"
                            rowKey="id"
                            dataSource={reportArchives || []}
                            columns={columns}
                            pagination={pagination}
                            scroll={{ y: 300 }}
                            bodyStyle={{ minHeight: 300 }}
                            onRowClick={this.handleSwitchArchivePage.bind(this)}
                        />
                    )}
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps, nextState) {
        const { reportId, visible } = this.props;
        if (visible != nextProps.visible) {
            this.reportArchiveListRequest(1);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSwitchArchivePage(item) {
        const url = `/widgets/reportArchives/${item.id}`;
        const { onOpen } = this.props;
        onOpen && onOpen(url);
    }

    handleCancelArchivedReportListModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    handlePageNumChange(page, pageSize) {
        this.reportArchiveListRequest(page);
    }

    reportArchiveListRequest(pageNum) {
        const { setError, reportId, state } = this.props;
        if (!reportId || !pageNum) {
            return;
        }
        const options = {
            reportId: reportId,
            pageNum: pageNum,
            pageSize: this.state.pageSize,
        };
        if (state) {
            options.state = state;
        }
        this.setState(
            {
                isLoading: true,
            },
            () => {
                reportArchivesApi
                    .listReportArchives(options)
                    .then(({ response, body }) => {
                        if (this.isMountedFlag) {
                            const { totalCount, pageNum, list, pageSize } = body.reportArchives || {};
                            this.setState({
                                isLoading: false,
                                reportArchives: list,
                                pageNum: pageNum,
                                pageSize: pageSize,
                                totalCount: totalCount,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                            setError(err);
                        }
                    });
            },
        );
    }

    handleReportArchiveApproveClick(reportArchiveId) {
        var state = 3; // Archived
        reportArchivesApi.updateReportArchiveState(reportArchiveId, state).then(() => {
            this.reportArchiveListRequest(1);
        });
    }
}

export default reduxUtility.connectComponent({
    component: ArchivedReportListModal,
    stateProps: ['lang', 'appState', 'parts', 'plants'],
    actionProps: ['setError'],
});
