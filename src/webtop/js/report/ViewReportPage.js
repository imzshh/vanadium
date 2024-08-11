/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import DataSourceCollectionControl from './DataSourceCollectionControl';
import FontAwesome from 'FontAwesome';
import LoadingControl from './LoadingControl';
import ReportHeaderToolControl from './ReportHeaderToolControl';
import ReportParamsSetBox from './ReportParamsSetBox';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';

import * as reportApi from '../apis/reportApi';

class ViewReportPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportTpl: null,
            reportName: '',
            lastArchiveId: '',
            pageIndex: '',
            isUpdateFormParams: false,
            pageInfo: null,
            isLoading: false,
            updatePage: false,
            currentDataSourceKey: null,
            isHideSettingContainer: false,
        };
        this.reportDataSources = [];
    }

    render() {
        const { params } = this.props;
        let urlParams = apiUtility.getParams() || {};
        const { reportTpl, pageIndex, reportName, pageInfo, isLoading, isUpdateFormParams, currentDataSourceKey, isHideSettingContainer, lastArchiveId } =
            this.state;
        const reportDataSources = this.reportDataSources;
        const { dataSources, attributes, pages, mastPages } = reportTpl || {};

        let dataSourceNameList = [];
        dataSources &&
            Object.keys(dataSources).forEach((key) => {
                const { name } = dataSources[key] || {};
                name && dataSourceNameList.push(name);
            });

        const { zoom } = objectUtility.integratedReportComponentData({ component: { attributes: attributes } });
        const reportAttributes = attributes ? Object.assign({}, attributes) : null;
        let pageAttributes = null;
        let pageComponents = null;
        let pageName = '';
        if (pages && pageIndex != null) {
            pageAttributes = pages[pageIndex] && pages[pageIndex].attributes;
            pageComponents = pages[pageIndex] && pages[pageIndex].components;
            pageName = pageAttributes && pageAttributes.pageName && pageAttributes.pageName.value;
        }
        if (Object.keys(urlParams).length) {
            reportAttributes &&
                Object.keys(reportAttributes).forEach((reportItemKey) => {
                    const reportItem = reportAttributes[reportItemKey];
                    const sourceFieldValue = urlParams[reportItem.sourceFieldName];
                    if (reportItem.valueSource == 'queryString' && sourceFieldValue !== undefined) {
                        reportItem.value = sourceFieldValue;
                    }
                });
            pageAttributes &&
                Object.keys(pageAttributes).forEach((pageItemKey) => {
                    const pageItem = pageAttributes[pageItemKey];
                    const sourceFieldValue = urlParams[pageItem.sourceFieldName];
                    if (pageItem.valueSource == 'queryString' && sourceFieldValue !== undefined) {
                        pageItem.value = sourceFieldValue;
                    }
                });
        }
        const { partId } = params || {};

        return (
            <div className="v-relative-container">
                <div className={isHideSettingContainer ? 'v-view-report v-hide-setting-container' : 'v-view-report'}>
                    <div className="v-report-header">
                        <ReportHeaderToolControl
                            reportTpl={reportTpl}
                            pageComponents={pageComponents}
                            pageIndex={pageIndex}
                            params={params}
                            router={this.context.router}
                            name={reportName}
                            state="view"
                            lastArchiveId={lastArchiveId}
                            onPage={this.handleChangeCurrentReport.bind(this)}
                        />
                    </div>
                    <div className="v-make-report-content">
                        <div className="v-report-canvas">
                            <div className="v-canvas-info-container" style={{ zoom: zoom || 1 }}>
                                <div className="v-canvas-page-title">{pageName}</div>
                                <div className="v-canvas-size">1188 * 840 {zoom * 100}%</div>
                            </div>
                            <div className="v-report-canvas-content">
                                <div className="v-canvas-component-container" style={{ zoom: zoom || 1 }}>
                                    <LoadingControl isLoading={isLoading} />
                                    <ReportTemplateCanvasControl
                                        state="view"
                                        pageComponents={pageComponents}
                                        pageSetting={pageInfo}
                                        dataSource={reportDataSources}
                                        dataSourceNames={dataSourceNameList}
                                        mastPages={mastPages}
                                        reportAttributes={reportAttributes}
                                        pageAttributes={pageAttributes}
                                        params={urlParams}
                                        onComponentData={this.handleListenComponentDataRequest.bind(this)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="v-make-report-set">
                        <ReportParamsSetBox
                            state="view"
                            isUpdate={isUpdateFormParams}
                            dataSource={reportDataSources}
                            reportTpl={reportTpl}
                            params={params}
                            selectedKey={currentDataSourceKey}
                            onChange={this.handleComponentFormParamsChange.bind(this)}
                            onTreeSelect={this.handleComponentTreeNodeSelect.bind(this)}
                            onDataChange={this.handleDataSourcesFormChange.bind(this)}
                        />
                    </div>
                    <div className="v-hide-setting-btn" onClick={this.handleShowOrHideSetting.bind(this)}>
                        <FontAwesome type={isHideSettingContainer ? 'angle-double-left' : 'angle-double-right'} />
                    </div>
                </div>
                <div className="v-hide-container">
                    <DataSourceCollectionControl
                        dataSourceAttributes={dataSources}
                        reportAttributes={reportAttributes}
                        report={reportTpl}
                        state="view"
                        urlParams={urlParams}
                        onDataSourceChange={this.handleListenDataSourceChange.bind(this)}
                    />
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedReportFlag = true;
        const { parts, listPartsRequest } = this.props;
        if (!parts || !parts.count()) {
            listPartsRequest();
        }
        this.getReportsTemplate();
    }

    componentWillUnmount() {
        this.isMountedReportFlag = false;
    }

    handleShowOrHideSetting(e) {
        e.preventDefault();
        e.stopPropagation();
        this.setState({
            isHideSettingContainer: !this.state.isHideSettingContainer,
        });
    }

    handleListenDataSourceChange(dataSource) {
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(dataSource, reportDataSources);
        this.setState({
            updatePage: !this.state.updatePage,
        });
    }

    handleListenComponentDataRequest(componentData) {
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(componentData, reportDataSources);
        this.setState({
            updatePage: !this.state.updatePage,
        });
    }

    handleComponentFormParamsChange(attrs, tabKey) {
        const { currentDataSourceKey, reportTpl, isUpdateFormParams } = this.state;
        const tpl = objectUtility.deepCloneObject(reportTpl);
        const { dataSources } = tpl || {};
        if (tabKey == 'dataSources' && currentDataSourceKey) {
            dataSources[currentDataSourceKey].attributes = attrs;
            tpl.dataSources = Object.assign({}, dataSources);
        }
        if (tabKey == 'components' && (!currentDataSourceKey || currentDataSourceKey == 'report_one')) {
            tpl.attributes = attrs;
        }
        this.setState({
            reportTpl: tpl,
            isUpdateFormParams: !isUpdateFormParams,
        });
    }

    handleComponentTreeNodeSelect(key, index) {
        this.setState({
            currentDataSourceKey: key,
        });
    }

    handleDataSourcesFormChange(dataSource) {
        const { reportTpl, isUpdateFormParams } = this.state;
        const { dataSources } = reportTpl || {};
        let newDataSources = {};
        if (dataSources) {
            newDataSources = objectUtility.deepCloneObject(dataSources);
        }
        newDataSources['_' + dataSource.id] = dataSource;
        const tpl = reportTpl ? Object.assign({}, reportTpl, { dataSources: newDataSources }) : { dataSources: newDataSources };
        this.setState({
            reportTpl: tpl,
            currentDataSourceKey: '_' + dataSource.id,
            isUpdateFormParams: !isUpdateFormParams,
        });
    }

    handleChangeCurrentReport(reportTpl, pageIndex, info) {
        const updateState = {
            reportTpl: reportTpl,
            pageIndex: pageIndex,
        };
        if (info) {
            updateState.pageInfo = info;
        }
        this.setState(updateState);
    }

    getReportsTemplate() {
        const { reportId } = this.props.params || {};
        if (reportId && reportId != 'new') {
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    this.reportTemplateDataRequest(reportId);
                },
            );
        }
    }

    reportTemplateDataRequest(reportId) {
        const { setError } = this.props;
        reportApi
            .getReportById(reportId)
            .then(({ response, body }) => {
                if (this.isMountedReportFlag) {
                    const { detail, name, lastArchiveId } = body.report || {};
                    const reportTpl = objectUtility.parseReportTemplateData(detail);
                    let reports = detail && detail.pages;
                    this.setState({
                        reportTpl: reportTpl,
                        isUpdateFormParams: !this.state.isUpdateFormParams,
                        pageInfo: { total: reports.length || 1, pageNum: 1 },
                        reportName: name,
                        lastArchiveId: lastArchiveId,
                        pageIndex: 0,
                        isLoading: false,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedReportFlag) {
                    setError && setError(err);
                    this.setState({
                        isLoading: false,
                    });
                }
            });
    }
}

ViewReportPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ViewReportPage,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'listPartsRequest'],
});
