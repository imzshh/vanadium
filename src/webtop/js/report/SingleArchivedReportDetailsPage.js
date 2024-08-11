import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import { Tabs } from 'antd';
const TabPane = Tabs.TabPane;

import * as reportArchivesApi from '../apis/reportArchivesApi';
import * as reportRevisionsApi from '../apis/reportRevisionsApi';

class SingleArchivedReportDetailsPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportTpl: null,
            isLoading: false,
            tabSelectedKey: '',
        };
    }

    render() {
        const { lang } = this.props;
        const { reportTpl, isLoading, tabSelectedKey, screenshots } = this.state;
        let urlParams = apiUtility.getParams() || {};
        let paramsLength = Object.keys(urlParams).length;
        const { attributes, pages, dataSet, mastPages, dataSources } = reportTpl || {};

        let dataSourceNameList = [];
        dataSources &&
            Object.keys(dataSources).forEach((key) => {
                const { name } = dataSources[key] || {};
                name && dataSourceNameList.push(name);
            });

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

        if (isLoading) {
            return (
                <div className="v-single-archive-page">
                    <LoadingControl isLoading={isLoading} />
                </div>
            );
        }

        if (screenshots && screenshots.length) {
            return (
                <div className="v-single-archive-page">
                    <div
                        className="v-tabs"
                        style={{ overflow: 'hidden' }}
                        onMouseEnter={this.handleMouseEnter.bind(this)}
                        onMouseLeave={this.handleMouseLeave.bind(this)}
                    >
                        <Tabs activeKey={tabSelectedKey + ''}>
                            {screenshots &&
                                screenshots.map((screenshot, index) => {
                                    if (index > 2) {
                                        return null;
                                    }
                                    let imageUrl = `/download/local?filePath=${encodeURIComponent(screenshot)}`;

                                    return (
                                        <TabPane tab={screenshot} key={screenshot}>
                                            <a href={imageUrl} target={'_blank'}>
                                                <img style={{ width: '100%' }} src={imageUrl} />
                                            </a>
                                        </TabPane>
                                    );
                                })}
                        </Tabs>
                    </div>
                    <ul className="v-tabs-footer">
                        {screenshots &&
                            screenshots.map((screenshot, index) => {
                                if (index > 2) {
                                    return null;
                                }
                                let liClassName = 'v-tabs-item';
                                if (screenshot == tabSelectedKey) {
                                    liClassName = 'v-tabs-item v-tabs-item-selected';
                                }
                                return <li key={screenshot} className={liClassName} onClick={(e) => this.handleSwitchTab(e, screenshot)}></li>;
                            })}
                    </ul>
                </div>
            );
        }

        return (
            <div className="v-single-archive-page">
                <div className="v-tabs" onMouseEnter={this.handleMouseEnter.bind(this)} onMouseLeave={this.handleMouseLeave.bind(this)}>
                    <Tabs activeKey={tabSelectedKey + ''}>
                        {pages &&
                            pages.map((page, index) => {
                                if (index > 2) {
                                    return null;
                                }
                                const pageAttributes = page.attributes && Object.assign({}, page.attributes);
                                const pageInfo = { pageNum: index + 1, total: pages.length };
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
                                return (
                                    <TabPane tab={page.name} key={page.id}>
                                        <div className="v-canvas-normal" style={{ zoom: 862 / 1188 }}>
                                            <ReportTemplateCanvasControl
                                                pageComponents={page.components}
                                                pageAttributes={pageAttributes}
                                                reportAttributes={reportAttributes}
                                                params={urlParams}
                                                dataSource={dataSet}
                                                dataSourceNames={dataSourceNameList}
                                                index={index}
                                                state="export"
                                                pageSetting={pageInfo}
                                                mastPages={mastPages}
                                            />
                                        </div>
                                    </TabPane>
                                );
                            })}
                    </Tabs>
                </div>
                <ul className="v-tabs-footer">
                    {pages &&
                        pages.map((tab, index) => {
                            if (index > 2) {
                                return null;
                            }
                            let liClassName = 'v-tabs-item';
                            if (tab.id == tabSelectedKey) {
                                liClassName = 'v-tabs-item v-tabs-item-selected';
                            }
                            return <li key={tab.id} className={liClassName} onClick={(e) => this.handleSwitchTab(e, tab.id || {})}></li>;
                        })}
                </ul>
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
    }

    componentDidUpdate(nextProps, nextState) {
        const { reportArchiveId } = this.props.params || {};
        const nextParams = nextProps.params || {};
        if (reportArchiveId != nextParams.reportArchiveId) {
            this.getReportsTemplate();
        }
    }

    componentWillUnmount() {
        this.isMountedReportTplFlag = false;
        this.tabsSwitchInterval && clearInterval(this.tabsSwitchInterval);
    }

    handleSwitchTab(e, tabKey) {
        this.setState({
            tabSelectedKey: tabKey,
        });
    }

    listenSetInterval(reportTpl) {
        const { pages = [] } = reportTpl || {};
        let total = pages.length;
        if (total) {
            total = total > 3 ? 3 : total;
            this.tabsSwitchInterval && clearInterval(this.tabsSwitchInterval);
            this.tabsSwitchInterval = setInterval(() => {
                if (this._mouseIn) {
                    return;
                }
                const { tabSelectedKey } = this.state;
                let currentIndex = pages.findIndex((item) => item.id == tabSelectedKey);
                currentIndex = currentIndex > -1 && currentIndex < total - 1 ? currentIndex + 1 : 0;
                const { id } = pages[currentIndex] || {};
                this.setState({
                    tabSelectedKey: id,
                });
            }, 5000);
        }
    }

    handleMouseEnter() {
        this._mouseIn = true;
    }

    handleMouseLeave() {
        this._mouseIn = false;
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
                    reportArchivesApi.listReportArchiveScreenshots(reportArchiveId).then(({ response, body }) => {
                        let screenshots = body.screenshots;
                        if (screenshots && screenshots.length) {
                            this.setState({
                                isLoading: false,
                                tabSelectedKey: screenshots[0],
                                screenshots: screenshots,
                            });
                            this.listenSetInterval({
                                pages: screenshots.map((screenshot) => {
                                    return { id: screenshot };
                                }),
                            });
                            return;
                        }
                        reportArchivesApi
                            .getReportArchiveDetails(reportArchiveId)
                            .then(({ response, body }) => {
                                if (this.isMountedReportTplFlag) {
                                    const { detail, name, revisionId } = body.reportArchive || {};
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
                                            const { pages = [] } = reportTpl;
                                            this.listenSetInterval(reportTpl);
                                            this.setState({
                                                reportTpl: reportTpl,
                                                tabSelectedKey: (pages[0] && pages[0].id) || '',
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
                    });
                },
            );
        }
    }
}

SingleArchivedReportDetailsPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: SingleArchivedReportDetailsPage,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'listPartsRequest'],
});
