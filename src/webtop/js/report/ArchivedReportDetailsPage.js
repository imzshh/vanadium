/**
 * Created by benyue.liu on 2017/7/11.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import ArchivedReportListModal from './ArchivedReportListModal';
import FontAwesome from 'FontAwesome';
import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import * as reportArchivesApi from '../apis/reportArchivesApi';
import * as reportRevisionsApi from '../apis/reportRevisionsApi';

import { Tooltip, Button, Spin } from 'antd';

class ArchivedReportDetailsPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportTpl: null,
            reportShowType: 'turnPage',
            archivedReportListModal: false,
            reportId: null,
            pageListVisible: false,
            pageIndex: 0,
            reportName: '',
            pageNum: 1,
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { isLoading, reportName, reportShowType, pageIndex = 0, pageListVisible, reportZoom, archivedReportListModal, reportId } = this.state;
        let { reportTpl, pageNum } = this.state;
        if (!reportTpl) {
            reportTpl = {};
        }

        let urlParams = apiUtility.getParams() || {};
        let paramsLength = Object.keys(urlParams).length;
        const { attributes, dataSet, mastPages, dataSources } = reportTpl || {};

        let dataSourceNameList = [];
        dataSources &&
            Object.keys(dataSources).forEach((key) => {
                const { name } = dataSources[key] || {};
                name && dataSourceNameList.push(name);
            });

        let pages = reportTpl.pages || [];
        const reportAttributes = attributes && Object.assign({}, attributes);
        if (paramsLength) {
            reportAttributes &&
                Object.keys(reportAttributes).forEach((reportItemKey) => {
                    const reportItem = reportAttributes[reportItemKey];
                    const sourceFieldValue = urlParams[reportItem.sourceFieldName];
                    if (reportItem.valueSource == 'queryString' && sourceFieldValue !== undefined) {
                        reportItem.value = sourceFieldValue;
                    }
                });
        }
        const reportItems = [];
        const reportNameItems = [];
        const pageLength = (pages && pages.length) || 1;
        console.log('render archived report details page. page count: ' + pages.length);
        pages &&
            pages.forEach((page, index) => {
                const pageAttributes = (page.attributes && Object.assign({}, page.attributes)) || {};

                if (pageListVisible) {
                    const pageName = pageAttributes.pageName && pageAttributes.pageName.value;
                    const itemClassName = index == pageIndex ? 'v-archive-page-menu-item v-archive-page-menu-item-selected' : 'v-archive-page-menu-item';
                    reportNameItems.push(
                        <div key={'pageMenuItem-' + index} className={itemClassName} onClick={() => this.handleSwitchPageNum(index)}>
                            {pageName || lang.definePageName(index + 1)}
                        </div>,
                    );
                }

                if (reportShowType == 'turnPage' && pageIndex != index) {
                    return;
                }

                const pageInfo = { pageNum: index + 1, total: pages.length };
                if (reportShowType == 'scroll' && (index < 2 * (pageNum - 2) || index > pageNum * 2 + 2)) {
                    reportItems.push(
                        <ReportTemplateCanvasControl
                            pageComponents={[]}
                            key={index}
                            pageAttributes={{}}
                            dataSourceNames={[]}
                            reportAttributes={{}}
                            params={{}}
                            dataSource={{}}
                            index={index}
                            state="export"
                            pageSetting={{}}
                            mastPages={[]}
                        />,
                    );
                    reportItems.push(<div key={'placeholder-' + page.id} className="v-report-canvas-placeholder"></div>);
                    return;
                }

                if (paramsLength) {
                    pageAttributes &&
                        Object.keys(pageAttributes).forEach((pageItemKey) => {
                            const pageItem = pageAttributes[pageItemKey];
                            const sourceFieldValue = urlParams[pageItem.sourceFieldName];
                            if (pageItem.valueSource == 'queryString' && sourceFieldValue !== undefined) {
                                pageItem.value = sourceFieldValue;
                            }
                        });
                }

                reportItems.push(
                    <ReportTemplateCanvasControl
                        pageComponents={page.components}
                        key={page.id}
                        pageAttributes={pageAttributes}
                        reportAttributes={reportAttributes}
                        params={urlParams}
                        dataSource={dataSet}
                        dataSourceNames={dataSourceNameList}
                        index={index}
                        state="export"
                        pageSetting={pageInfo}
                        mastPages={mastPages}
                    />,
                );

                reportItems.push(<div key={'placeholder-' + page.id} className="v-report-canvas-placeholder"></div>);
            });

        if (isLoading) {
            return (
                <div className="v-canvas-component-container">
                    <LoadingControl isLoading={isLoading} />
                </div>
            );
        }

        const scrollBtnStyle = reportShowType == 'scroll' ? 'v-archive-setting-font v-item-text-selected' : 'v-archive-setting-font';
        const turnPageBtnStyle = reportShowType == 'turnPage' ? 'v-archive-setting-font v-item-text-selected' : 'v-archive-setting-font';

        let pageUpStyle = 'v-archive-setting-icon';
        if (pageIndex == 0) {
            pageUpStyle = 'v-archive-setting-icon v-handle-not-allowed';
        }

        let pageDownStyle = 'v-archive-setting-icon';
        if (pageIndex == pageLength - 1) {
            pageDownStyle = 'v-archive-setting-icon v-handle-not-allowed';
        }

        return (
            <div className="v-view-report v-overflow-hidden">
                <div className="v-report-archives-header">
                    <div className="v-archive-setting-container">
                        <ul className="v-archive-setting-list">
                            <li className="v-archive-setting-item">
                                <Button type="primary" icon="download" onClick={this.handleDownloadCurrentArchiveReport.bind(this)}>
                                    {lang.download}
                                </Button>
                            </li>
                            <li className="v-archive-setting-item">
                                <div className="v-separate-line-vertical"></div>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleSwitchToTurnPage.bind(this)}>
                                <div className={turnPageBtnStyle}>{lang.turnPage}</div>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleSwitchToScroll.bind(this)}>
                                <div className={scrollBtnStyle}>{lang.scroll}</div>
                            </li>
                            <li className="v-archive-setting-item">
                                <div className="v-separate-line-vertical"></div>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleArchivesPageUp.bind(this)}>
                                <Tooltip placement="top" title={lang.previousPage}>
                                    <div className={pageUpStyle}>
                                        <FontAwesome type="arrow-up" />
                                    </div>
                                </Tooltip>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleArchivesPageDown.bind(this)}>
                                <Tooltip placement="top" title={lang.nextPage}>
                                    <div className={pageDownStyle}>
                                        <FontAwesome type="arrow-down" />
                                    </div>
                                </Tooltip>
                            </li>
                            <li className="v-archive-setting-item">
                                <div className="v-separate-line-vertical"></div>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleEnlargeReport.bind(this)}>
                                <Tooltip placement="top" title={lang.enlarge}>
                                    <div className="v-archive-setting-icon">
                                        <FontAwesome type="search-plus" />
                                    </div>
                                </Tooltip>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleShrinkReport.bind(this)}>
                                <Tooltip placement="top" title={lang.shrink}>
                                    <div className="v-archive-setting-icon">
                                        <FontAwesome type="search-minus" />
                                    </div>
                                </Tooltip>
                            </li>
                        </ul>
                    </div>
                    <div className="v-archive-page-button" onClick={this.handleTriggerShowPageList.bind(this)}>
                        <Tooltip placement="top" title={lang.reportPage}>
                            <div className="v-archive-setting-icon">
                                <FontAwesome type="copy" />
                            </div>
                        </Tooltip>
                    </div>
                    <div className="v-archive-page-button" onClick={this.handleSwitchArchiveReport.bind(this)}>
                        <Tooltip placement="top" title={lang.historicalReport}>
                            <div className="v-archive-setting-icon">
                                <FontAwesome type="history" />
                            </div>
                        </Tooltip>
                        <ArchivedReportListModal
                            key={reportId}
                            visible={archivedReportListModal}
                            reportId={reportId}
                            router={this.context.router}
                            state={3}
                            targetType="_self"
                            onCancel={this.handleCancelArchivedReportListModal.bind(this)}
                            params={this.props.params}
                            onOpen={this.handleOpenArchivePage.bind(this)}
                        />
                    </div>
                    <div className="v-archive-page-title">{reportName}</div>
                </div>
                <div className={pageListVisible ? 'v-archive-page-menu' : 'v-hide-container'}>{reportNameItems}</div>
                <div className="v-archive-page-content" style={{ zoom: reportZoom }} id="archive_report" onScroll={this.handleListenScroll.bind(this)}>
                    {reportItems}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedReportTplFlag = true;
        this.$report = document.getElementById('archive_report');
        const { listPartsRequest, parts } = this.props;
        if (!parts || !parts.count()) {
            listPartsRequest();
        }
        this.getReportsTemplate();
    }

    componentDidUpdate(nextProps, nextState) {
        const { reportArchiveId } = this.props.params || {};
        const nextParams = nextProps.params || {};
        if (nextState.reportTpl != this.state.reportTpl) {
            this.$report = document.getElementById('archive_report');
        }
        if (reportArchiveId != nextParams.reportArchiveId) {
            this.getReportsTemplate();
        }
    }

    componentWillUnmount() {
        this.isMountedReportTplFlag = false;
    }

    handleListenScroll(e) {
        const scrollTop = e.target.scrollTop;
        this.setTimeoutArchivedReportScroll && clearTimeout(this.setTimeoutArchivedReportScroll);
        this.setTimeoutArchivedReportScroll = setTimeout(() => {
            this.handleScrollTopChange(scrollTop);
            clearTimeout(this.setTimeoutArchivedReportScroll);
        }, 200);
    }

    handleScrollTopChange(scrollTop) {
        const { pageNum = 0, reportShowType } = this.state;
        if (reportShowType != 'scroll') {
            return;
        }
        const pageIndex = Math.ceil(scrollTop / 850);
        this.scrollToPageIndex = pageIndex;
        const nextPageNum = Math.ceil(scrollTop / (2 * 850));
        if (pageNum != nextPageNum && pageNum - 1 != nextPageNum) {
            this.setState({
                pageNum: nextPageNum,
                pageIndex: pageIndex,
            });
        }
    }

    handleDownloadCurrentArchiveReport() {
        const { reportArchiveId } = this.props.params;
        const { reportName } = this.state;
        const protocol = location.protocol;
        const host = location.host;
        let reportUrl = `/app/#/exportReports/reportArchive/${reportArchiveId}`;
        if (host) {
            reportUrl = `${host}` + reportUrl;
            if (protocol) {
                reportUrl = `${protocol}//` + reportUrl;
            }
        }
        let exportPdfUrl = `/export/pdf?name=ReportArchive&ReportArchiveId=${reportArchiveId}&totalPageCount=${this.getTotalPageCount()}&url=${encodeURIComponent(
            reportUrl,
        )}&fileName=${encodeURIComponent(reportName)}`;
        if (host) {
            exportPdfUrl = `${host}` + exportPdfUrl;
            if (protocol) {
                exportPdfUrl = `${protocol}//` + exportPdfUrl;
            }
        }
        console.log(exportPdfUrl);
        location.href = exportPdfUrl;
    }

    getTotalPageCount() {
        const { reportTpl } = this.state;
        if (!reportTpl) {
            return 0;
        }

        const { pages } = reportTpl;
        if (!pages) {
            return 0;
        }
        return pages.length;
    }

    handleOpenArchivePage(url) {
        url &&
            this.setState(
                {
                    archivedReportListModal: false,
                },
                () => {
                    this.context.router.push(url);
                },
            );
    }

    handleSwitchArchiveReport() {
        this.setState({
            archivedReportListModal: true,
        });
    }

    handleCancelArchivedReportListModal() {
        this.setState({
            archivedReportListModal: false,
        });
    }

    handleScrollToTop(index) {
        const { reportShowType, pageNum } = this.state;
        if (reportShowType == 'scroll') {
            const $report = this.$report;
            $report && ($report.scrollTop = 850 * index);
        }
    }

    handleSwitchPageNum(index) {
        this.setState(
            {
                pageIndex: index,
            },
            () => {
                this.handleScrollToTop(index);
            },
        );
    }

    handleTriggerShowPageList() {
        const { pageListVisible } = this.state;
        this.setState({
            pageListVisible: !pageListVisible,
        });
    }

    handleEnlargeReport() {
        const { reportZoom = 1 } = this.state;
        this.setState({
            reportZoom: reportZoom + 0.1,
        });
    }

    handleShrinkReport() {
        const { reportZoom = 1 } = this.state;
        const currentZoom = reportZoom - 0.1;
        this.setState({
            reportZoom: currentZoom < 0 ? reportZoom : currentZoom,
        });
    }

    handleArchivesPageUp() {
        const { pageIndex = 0 } = this.state;
        const currentPageIndex = this.scrollToPageIndex || pageIndex;
        if (currentPageIndex > 0) {
            this.scrollToPageIndex = null;
            this.handleScrollToTop(currentPageIndex - 1);
            this.setState({
                pageIndex: currentPageIndex - 1,
            });
        }
    }

    handleArchivesPageDown() {
        const { reportTpl, pageIndex = 0 } = this.state;
        const currentPageIndex = this.scrollToPageIndex || pageIndex;
        const { pages } = reportTpl || {};
        const pageLength = pages && pages.length;
        if (pageLength && currentPageIndex < pageLength - 1) {
            this.scrollToPageIndex = null;
            this.handleScrollToTop(currentPageIndex + 1);
            this.setState({
                pageIndex: currentPageIndex + 1,
            });
        }
    }

    handleSwitchToScroll() {
        this.setState({
            reportShowType: 'scroll',
            pageNum: 1,
        });
    }

    handleSwitchToTurnPage() {
        this.setState({
            reportShowType: 'turnPage',
            pageNum: 1,
        });
    }

    getReportsTemplate() {
        const { setError } = this.props;
        const { reportArchiveId } = this.props.params || {};
        if (reportArchiveId != null) {
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    reportArchivesApi
                        .getReportArchiveDetails(reportArchiveId)
                        .then(({ response, body }) => {
                            if (this.isMountedReportTplFlag) {
                                const { detail, name, reportId, revisionId } = body.reportArchive || {};
                                const { dataSet } = objectUtility.parseReportTemplateData(detail) || {};
                                document.title = name;
                                return { dataSet, reportArchive: body.reportArchive };
                            }
                        })
                        .then(({ dataSet, reportArchive }) => {
                            const { name, reportId, revisionId } = reportArchive || {};
                            reportRevisionsApi
                                .loadReportRevision(revisionId)
                                .then(({ response, body }) => {
                                    if (this.isMountedReportTplFlag) {
                                        const { detail } = body.reportRevision || {};
                                        const reportTpl = objectUtility.parseReportTemplateData(detail) || {};
                                        reportTpl.dataSet = dataSet;
                                        this.setState({
                                            reportTpl: reportTpl,
                                            reportId: reportId,
                                            reportName: name,
                                            isLoading: false,
                                        });
                                    }
                                })
                                .catch((err) => {
                                    if (this.isMountedReportTplFlag) {
                                        setError && setError(err);
                                        this.setState({
                                            isLoading: false,
                                        });
                                    }
                                });
                        })
                        .catch((err) => {
                            if (this.isMountedReportTplFlag) {
                                setError && setError(err);
                                this.setState({
                                    isLoading: false,
                                });
                            }
                        });
                },
            );
        }
    }
}

ArchivedReportDetailsPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ArchivedReportDetailsPage,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'listPartsRequest'],
});
