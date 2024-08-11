/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, { Component } from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as rendererUtility from '../utilities/rendererUtility';
import DateTime from '../utilities/DateTime';
import DataSourceCollectionControl from './DataSourceCollectionControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import * as reportApi from '../apis/reportApi';

class ExportReportTemplatePage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportTpl: null,
            updatePage: false,
        };
        this.reportDataSources = [];
    }

    render() {
        let { reportTpl } = this.state;
        if (!reportTpl) {
            reportTpl = {};
        }

        const reportDataSources = this.reportDataSources;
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
                    isPaging={true}
                    state="export"
                    pageSetting={pageInfo}
                    mastPages={mastPages}
                    onComponentData={this.handleListenComponentDataRequest.bind(this)}
                    onPageLoaded={(pageType) => this.handleComponentDataLoaded(pageType, pageInfo.pageNum)}
                />,
            );
        }

        return (
            <div className="v-export-report">
                {reportItems}
                <div className="v-hide-div">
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
    }

    componentWillUnmount() {
        this.isMountedReportTplFlag = false;
    }

    handleListenDataSourceChange(dataSource) {
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(dataSource, reportDataSources);
        if (!this._reportDataRequestCount) {
            this._reportDataRequestCount = 0;
        }
        if (dataSource.status == 100) {
            this._reportDataRequestCount++;
        } else if (dataSource.status != 600) {
            this._reportDataRequestCount--;
        }
    }

    handleListenComponentDataRequest(componentData) {
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(componentData, reportDataSources);
        if (!this._reportDataRequestCount) {
            this._reportDataRequestCount = 0;
        }
        if (componentData.status == 100) {
            this._reportDataRequestCount++;
        } else if (componentData.status != 600) {
            this._reportDataRequestCount--;
        }
    }

    handleComponentDataLoaded(pageType, pageNum) {
        this.pageDataLoadCount = this.pageDataLoadCount - 1;

        let loadedPagesCount = this.loadedPagesCount || 0;
        this.loadedPagesCount = loadedPagesCount + 1;
        console.log(loadedPagesCount + 'pages loaded.');
        console.log(`which page: ${pageNum}`);
        console.log(DateTime.parse(new Date()).toString());

        if (!this.pageDataLoadCount || this.pageDataLoadCount === 0) {
            window.dataLoadOverFlag = true;
            console.log('All pages loaded.');
        }
    }

    getReportsTemplate() {
        const { setError } = this.props;
        const { reportId } = this.props.params || {};
        if (reportId && reportId != 'new') {
            reportApi
                .getReportById(reportId)
                .then(({ response, body }) => {
                    if (this.isMountedReportTplFlag) {
                        const { detail } = body.report || {};
                        const reportTpl = objectUtility.parseReportTemplateData(detail);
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

                        this.setState(
                            {
                                reportTpl: reportTpl,
                            },
                            () => {
                                console.log('data loaded: ', DateTime.parse(new Date()).toString());
                                this._listenReportDataRender && clearInterval(this._listenReportDataRender);
                                this._listenReportDataRender = setInterval(() => {
                                    if (this._reportDataRequestCount === 0) {
                                        this.setState({
                                            updatePage: !this.state.updatePage,
                                        });
                                        clearInterval(this._listenReportDataRender);
                                    }
                                }, 1000);
                            },
                        );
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
}

export default reduxUtility.connectComponent({
    component: ExportReportTemplatePage,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'listPartsRequest'],
});
