/**
 *
 */
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import DataSourceCollectionControl from './DataSourceCollectionControl';
import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';

import * as reportApi from '../apis/reportApi';
import * as reportArchivesApi from '../apis/reportArchivesApi';

import { Spin } from 'antd';

class PreviewReportTemplatePage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            report: null,
            reportTpl: null,
            isLoading: false,
            updateCurrentPage: false,
            pageNum: 1,
        };
        this.reportDataSources = [];
    }

    render() {
        let { reportTpl, isLoading, pageNum } = this.state;
        if (!reportTpl) {
            reportTpl = {};
        }

        let urlParams = apiUtility.getParams() || {};
        let paramsLength = Object.keys(urlParams).length;
        const { attributes, dataSources, mastPages } = reportTpl || {};

        let dataSourceNameList = [];
        dataSources &&
            Object.keys(dataSources).forEach((key) => {
                const { name } = dataSources[key] || {};
                name && dataSourceNameList.push(name);
            });

        let pages = reportTpl.pages || [];
        const reportAttributes = attributes && Object.assign({}, attributes);
        const reportState = 'export';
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

        var pagesParam = urlParams.pages || '';
        var pagesParamParts = pagesParam.split('-');
        var pageNumBegin = parseInt(pagesParamParts[0], 10);
        if (!pageNumBegin || pageNumBegin < 0) {
            pageNumBegin = 1;
        }
        var pageNumEnd = parseInt(pagesParamParts[1], 10);
        if (!pageNumEnd || pageNumEnd > pages.length) {
            pageNumEnd = pages.length;
        }

        for (var index = pageNumBegin - 1; index < pageNumEnd; index++) {
            var page = pages[index];
            const pageInfo = { pageNum: index + 1, total: pages.length };
            const pageAttributes = page.attributes && Object.assign({}, page.attributes);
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
            if (index == 0) {
                reportItems.push(<div className="v-report-canvas-placeholder"></div>);
            }
            const reportDataSources = this.reportDataSources;

            if (index < 2 * (pageNum - 2) || index > 2 * pageNum + 2) {
                reportItems.push(
                    <ReportTemplateCanvasControl
                        pageComponents={[]}
                        key={page.id}
                        pageAttributes={{}}
                        reportAttributes={{}}
                        params={{}}
                        dataSource={{}}
                        dataSourceNames={[]}
                        index={index}
                        state={reportState}
                        pageSetting={pageInfo}
                        mastPages={[]}
                        onComponentData={this.handleListenComponentDataRequest.bind(this)}
                        onPageLoaded={this.handleComponentDataLoaded.bind(this)}
                    />,
                );
                reportItems.push(<div className="v-report-canvas-placeholder"></div>);
                continue;
            }

            reportItems.push(
                <ReportTemplateCanvasControl
                    pageComponents={page.components}
                    key={page.id}
                    pageAttributes={pageAttributes}
                    dataSourceNames={dataSourceNameList}
                    reportAttributes={reportAttributes}
                    params={urlParams}
                    dataSource={reportDataSources}
                    index={index}
                    state={reportState}
                    pageSetting={pageInfo}
                    mastPages={mastPages}
                    onComponentData={this.handleListenComponentDataRequest.bind(this)}
                    onPageLoaded={this.handleComponentDataLoaded.bind(this)}
                />,
            );
            reportItems.push(<div className="v-report-canvas-placeholder"></div>);
        }

        console.log('reportItems count: ' + reportItems.length);

        return (
            <div className="v-position-absolute" ref="view_report" onScroll={this.handleListenPageScroll.bind(this)}>
                <div className={isLoading ? 'v-hide-container' : ''}>{reportItems}</div>
                {isLoading && (
                    <div className="v-canvas-component-container">
                        <LoadingControl isLoading={isLoading} />
                    </div>
                )}
                <div className="v-hide-container">
                    <DataSourceCollectionControl
                        dataSourceAttributes={dataSources}
                        state="export"
                        urlParams={urlParams}
                        reportAttributes={reportAttributes}
                        onDataSourceChange={this.handleListenDataSourceChange.bind(this)}
                    />
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedReportTplFlag = true;
        const { listPartsRequest, parts } = this.props;
        this.$report = ReactDOM.findDOMNode(this.refs['view_report']);

        if (!parts || !parts.count()) {
            listPartsRequest();
        }
        this.getReportsTemplate();
    }

    componentWillUnmount() {
        this.isMountedReportTplFlag = false;
    }

    handleListenPageScroll(e) {
        e.preventDefault();
        e.stopPropagation();
        const scrollTop = e.target.scrollTop;
        this.setTimeoutViewReportScroll && clearTimeout(this.setTimeoutViewReportScroll);
        this.setTimeoutViewReportScroll = setTimeout(() => {
            this.handleScrollTopChange(scrollTop);
            clearTimeout(this.setTimeoutViewReportScroll);
        }, 200);
    }

    handleScrollTopChange(scrollTop) {
        const { pageNum = 0 } = this.state;
        const nextPageNum = Math.ceil(scrollTop / (2 * 850));
        if (pageNum != nextPageNum && pageNum - 1 != nextPageNum) {
            this.setState({
                pageNum: nextPageNum,
            });
        }
    }

    handleComponentDataLoaded(type) {
        this.pageDataLoadCount = this.pageDataLoadCount - 1;

        let loadedPagesCount = this.loadedPagesCount || 0;
        this.loadedPagesCount = loadedPagesCount + 1;
        console.log(loadedPagesCount + ' pages loaded.');

        console.log(this.pageDataLoadCount, type);
        if (!this.pageDataLoadCount || this.pageDataLoadCount === 0) {
            window.dataLoadOverFlag = true;
        }
    }

    handleListenDataSourceChange(dataSource) {
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(dataSource, reportDataSources);
        if (!this._archiveDataRequestCount) {
            this._archiveDataRequestCount = 0;
        }
        if (dataSource.status == 100) {
            this._archiveDataRequestCount++;
        } else if (dataSource.status != 600) {
            this._archiveDataRequestCount--;
        }
    }

    handleListenComponentDataRequest(componentData) {
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(componentData, reportDataSources);
        if (!this._archiveDataRequestCount) {
            this._archiveDataRequestCount = 0;
        }
        if (componentData.status == 100) {
            this._archiveDataRequestCount++;
        } else if (componentData.status != 600) {
            this._archiveDataRequestCount--;
        }
    }

    getReportsTemplate() {
        const { setError } = this.props;
        const { reportId } = this.props.params || {};
        if (reportId && reportId != 'new') {
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    reportApi
                        .getReportById(reportId)
                        .then(({ response, body }) => {
                            if (this.isMountedReportTplFlag) {
                                const { detail } = body.report || {};
                                const reportTpl = objectUtility.parseReportTemplateData(detail);
                                const { pages } = reportTpl || {};
                                this.pageDataLoadCount = pages ? pages.length : 0;
                                console.log(11111, this.pageDataLoadCount);

                                let urlParams = apiUtility.getParams() || {};
                                var pagesParam = urlParams.pages || '';
                                var pagesParamParts = pagesParam.split('-');
                                var pageNumBegin = parseInt(pagesParamParts[0], 10);
                                if (!pageNumBegin || pageNumBegin < 0) {
                                    pageNumBegin = 1;
                                }
                                var pageNumEnd = parseInt(pagesParamParts[1], 10);
                                if (!pageNumEnd || pageNumEnd > pages.length) {
                                    pageNumEnd = pages.length;
                                }

                                let pageCountToRender = pageNumEnd - pageNumBegin + 1;
                                if (pageCountToRender < this.pageDataLoadCount) {
                                    this.pageDataLoadCount = pageCountToRender;
                                }

                                this.setState(
                                    {
                                        report: body.report,
                                        reportTpl: reportTpl,
                                    },
                                    () => {
                                        this._listenReportArchiveRender && clearInterval(this._listenReportArchiveRender);
                                        this._listenReportArchiveRender = setInterval(() => {
                                            if (this._archiveDataRequestCount === 0) {
                                                this.setState({
                                                    isLoading: false,
                                                    updateCurrentPage: !this.state.updateCurrentPage,
                                                });
                                                clearInterval(this._listenReportArchiveRender);
                                            }
                                        }, 1000);
                                    },
                                );
                            }
                        })
                        .catch((err) => {
                            if (this.isMountedReportTplFlag) {
                                setError && setError(err);
                                window.dataLoadOverFlag = true;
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

export default reduxUtility.connectComponent({
    component: PreviewReportTemplatePage,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'listPartsRequest'],
});
