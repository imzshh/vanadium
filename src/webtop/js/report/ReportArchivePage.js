/**
 * 生成报告归档和查看报告页面
 */
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as rendererUtility from '../utilities/rendererUtility';

import DataSourceCollectionControl from './DataSourceCollectionControl';
import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';

import * as reportApi from '../apis/reportApi';
import * as reportArchivesApi from '../apis/reportArchivesApi';

import { Spin } from 'antd';

class ReportArchivePage extends Component {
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
                reportItems.push(<div key={'placeholder-first'} className="v-report-canvas-placeholder"></div>);
            }
            const reportDataSources = this.reportDataSources;

            reportItems.push(
                <ReportTemplateCanvasControl
                    pageName={pageAttributes.pageName.value}
                    pageComponents={page.components}
                    key={index + ''}
                    pageAttributes={pageAttributes}
                    dataSourceNames={dataSourceNameList}
                    reportAttributes={reportAttributes}
                    params={urlParams}
                    dataSource={reportDataSources}
                    index={index}
                    state="archived"
                    pageSetting={pageInfo}
                    mastPages={mastPages}
                    onComponentData={this.handleListenComponentDataRequest.bind(this)}
                    onPageLoaded={this.handleComponentDataLoaded.bind(this)}
                />,
            );
            reportItems.push(<div key={'placeholder-' + index} className="v-report-canvas-placeholder"></div>);
        }

        console.log('reportItems count: ' + reportItems.length);

        return (
            <div>
                {reportItems}
                <DataSourceCollectionControl
                    dataSourceAttributes={dataSources}
                    state="archived"
                    urlParams={urlParams}
                    reportAttributes={reportAttributes}
                    onDataSourceChange={this.handleListenDataSourceChange.bind(this)}
                />
            </div>
        );
    }

    componentDidMount() {
        this.isMountedReportTplFlag = true;
        const { listPartsRequest, parts } = this.props;
        if (!parts || !parts.count()) {
            listPartsRequest();
        }
        this.getReportsTemplate();
        setTimeout(() => {
            console.log('Timeout. Preparing to archive.');
            this.pageDataLoadCount = 0;
            this.createReportArchive();
        }, 200000);
    }

    componentWillUnmount() {
        this.isMountedReportTplFlag = false;
    }

    handleComponentDataLoaded(type) {
        this.pageDataLoadCount = this.pageDataLoadCount - 1;

        let loadedPagesCount = this.loadedPagesCount || 0;
        this.loadedPagesCount = loadedPagesCount + 1;
        console.log(loadedPagesCount + ' pages loaded.');

        console.log(this.pageDataLoadCount, type);
        if (!this.pageDataLoadCount || this.pageDataLoadCount === 0) {
            console.log('All pages loaded. Preparing to archive.');
            setTimeout(() => {
                this.createReportArchive();
            }, 10000);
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

    createReportArchive() {
        const urlParams = apiUtility.getParams() || {};
        const { setError } = this.props;
        const { reportId } = this.props.params || {};
        const { report } = this.state;

        const { category, name, lastRevisionId } = report;
        if (!lastRevisionId) {
            window.dataLoadOverFlag = true;
            return;
        }
        const dataSet = this.reportDataSources;
        const options = {
            name: urlParams.archiveName || name,
            category,
            detail: { dataSet },
            reportId: reportId,
            revisionId: lastRevisionId,
        };
        reportArchivesApi
            .createReportArchive(options)
            .then(({ response, body }) => {
                if (this.isMountedReportTplFlag) {
                    console.log('Report archive created.');
                    window.dataLoadOverFlag = true;
                }
            })
            .catch((err) => {
                if (this.isMountedReportTplFlag) {
                    window.dataLoadOverFlag = true;
                    setError && setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: ReportArchivePage,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'listPartsRequest'],
});
