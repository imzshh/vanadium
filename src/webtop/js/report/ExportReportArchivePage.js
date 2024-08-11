/**
 * Created by benyue.liu on 2017/7/24.
 */
import React, { Component } from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as rendererUtility from '../utilities/rendererUtility';

import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import * as reportArchivesApi from '../apis/reportArchivesApi';
import * as reportRevisionsApi from '../apis/reportRevisionsApi';

class ExportReportArchivePage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportTpl: null,
        };
    }

    render() {
        let { reportTpl } = this.state;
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
            reportItems.push(
                <ReportTemplateCanvasControl
                    pageComponents={page.components}
                    key={index + ''}
                    pageAttributes={pageAttributes}
                    reportAttributes={reportAttributes}
                    params={urlParams}
                    dataSource={dataSet}
                    dataSourceNames={dataSourceNameList}
                    index={index}
                    isPaging={true}
                    state="export"
                    pageSetting={pageInfo}
                    mastPages={mastPages}
                    onPageLoaded={this.handleComponentDataLoaded.bind(this)}
                />,
            );
        }
        return <div className="v-export-report">{reportItems}</div>;
    }

    componentWillMount() {
        window.dataLoadOverFlag = false;
        this.pageDataLoadCount = 0;
    }

    componentDidMount() {
        this.isMountedReportTplFlag = true;
        const { listPartsRequest, parts } = this.props;
        if (!parts || !parts.count()) {
            listPartsRequest();
        }
        this.getReportsTemplate();
        setTimeout(() => {
            console.log('Timeout. set dataLoadOverFlag.');
            window.dataLoadOverFlag = true;
        }, 200000);
    }

    componentWillUnmount() {
        this.isMountedReportTplFlag = false;
    }

    handleComponentDataLoaded() {
        this.pageDataLoadCount = this.pageDataLoadCount - 1;

        let loadedPagesCount = this.loadedPagesCount || 0;
        this.loadedPagesCount = loadedPagesCount + 1;
        console.log(loadedPagesCount + 'pages loaded.');

        if (!this.pageDataLoadCount || this.pageDataLoadCount === 0) {
            window.dataLoadOverFlag = true;
            console.log('All pages loaded.');
        }
    }

    getReportsTemplate() {
        const { setError } = this.props;
        const { reportArchiveId } = this.props.params || {};
        if (reportArchiveId != null) {
            reportArchivesApi
                .getReportArchiveDetails(reportArchiveId)
                .then(({ response, body }) => {
                    if (this.isMountedReportTplFlag) {
                        const { detail, revisionId } = body.reportArchive || {};
                        const { dataSet } = objectUtility.parseReportTemplateData(detail);
                        return { dataSet, revisionId };
                    }
                })
                .then(({ dataSet, revisionId }) => {
                    reportRevisionsApi
                        .loadReportRevision(revisionId)
                        .then(({ response, body }) => {
                            if (this.isMountedReportTplFlag) {
                                const { detail } = body.reportRevision || {};
                                const reportTpl = objectUtility.parseReportTemplateData(detail) || {};
                                reportTpl.dataSet = dataSet;
                                const { pages } = reportTpl || {};
                                let len = pages ? pages.length : 0;
                                if (len) {
                                    this.pageDataLoadCount = len;
                                } else {
                                    window.dataLoadOverFlag = true;
                                }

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

                                this.setState({
                                    reportTpl: reportTpl,
                                });
                            }
                        })
                        .catch((err) => {
                            if (this.isMountedReportTplFlag) {
                                window.dataLoadOverFlag = true;
                                setError && setError(err);
                            }
                        });
                })
                .catch((err) => {
                    if (this.isMountedReportTplFlag) {
                        window.dataLoadOverFlag = true;
                        setError && setError(err);
                    }
                });
        }
    }
}

export default reduxUtility.connectComponent({
    component: ExportReportArchivePage,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'listPartsRequest'],
});
