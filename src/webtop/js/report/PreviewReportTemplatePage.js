/**
 * Created by benyue.liu on 2017/7/7.
 */
import React, {Component} from 'react';
import ReactDOM from 'react-dom';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import DataSourceCollectionControl from './DataSourceCollectionControl';
import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';

import * as reportApi from '../apis/reportApi';
import * as reportArchivesApi from '../apis/reportArchivesApi';

import { Spin } from "antd";

class PreviewReportTemplatePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            report: null,
            reportTpl: null,
            isLoading: false,
            updateCurrentPage: false,
            pageNum: 1,
            isRendering: false
        };
        this.reportDataSources = [];
    }

    render(){
        const { isArchive } = this.props.params;
        let {reportTpl,isLoading,pageNum,isRendering} = this.state;
        if (!reportTpl) {
            reportTpl = {}
        }

        let urlParams = apiUtility.getParams() || {};
        let paramsLength = (Object.keys(urlParams)).length;
        const {attributes,dataSources,mastPages} = reportTpl || {};
        let pages = reportTpl.pages || [];
        const reportAttributes = attributes && Object.assign({},attributes);
        const reportState = isArchive == 'true' ? 'archived' : 'export';
        if(paramsLength){
            reportAttributes && Object.keys(reportAttributes).forEach(reportItemKey => {
                const reportItem = reportAttributes[reportItemKey];
                const sourceFieldValue = urlParams[reportItem.sourceFieldName];
                if(reportItem.valueSource == 'queryString' && sourceFieldValue !== undefined){
                    reportItem.value = sourceFieldValue;
                }
            });
        }
        const reportItems = [];
        
        var pagesParam = urlParams.pages || "";
        var pagesParamParts = pagesParam.split("-");
        var pageNumBegin = parseInt(pagesParamParts[0], 10);
        if (!pageNumBegin || pageNumBegin < 0) {
            pageNumBegin = 1;
        }
        var pageNumEnd = parseInt(pagesParamParts[1], 10);
        if (!pageNumEnd || pageNumEnd > pages.length) {
            pageNumEnd = pages.length;
        }

        for(var index = pageNumBegin - 1; index < pageNumEnd; index++) {
            var page = pages[index];
            const pageInfo = {pageNum: index+1,total: pages.length};
            const pageAttributes = page.attributes && Object.assign({},page.attributes);
            if(paramsLength){
                pageAttributes && Object.keys(pageAttributes).forEach(pageItemKey => {
                    const pageItem = pageAttributes[pageItemKey];
                    const sourceFieldValue = urlParams[pageItem.sourceFieldName];
                    if(pageItem.valueSource == 'queryString' && sourceFieldValue !== undefined){
                        pageItem.value = sourceFieldValue;
                    }
                });
            }
            if(index == 0){
                reportItems.push(<div className="v-report-canvas-placeholder"></div>);
            }
            const reportDataSources = this.reportDataSources;

            if(isArchive != "true" && (index < 5 * (pageNum - 2) || index > 5 * pageNum + 2)){
                reportItems.push(<ReportTemplateCanvasControl pageComponents={[]} key={page.id} pageAttributes={{}}
                                                        reportAttributes={{}} params={{}} dataSource={{}}
                                                        index={index} state={reportState} pageSetting={pageInfo} mastPages={[]}
                                                        onComponentData={this.handleListenComponentDataRequest.bind(this)}
                                                        onPageLoaded={this.handleComponentDataLoaded.bind(this)}/>);
                reportItems.push(<div className="v-report-canvas-placeholder"></div>);
                continue;
            }

            reportItems.push(<ReportTemplateCanvasControl pageComponents={page.components} key={page.id} pageAttributes={pageAttributes}
                                                        reportAttributes={reportAttributes} params={urlParams} dataSource={reportDataSources}
                                                        index={index} state={reportState} pageSetting={pageInfo} mastPages={mastPages}
                                                        onComponentData={this.handleListenComponentDataRequest.bind(this)}
                                                        onPageLoaded={this.handleComponentDataLoaded.bind(this)}/>);
            reportItems.push(<div className="v-report-canvas-placeholder"></div>);
        }

        console.log('reportItems count: ' + reportItems.length);

        if(isArchive == 'true'){
            return (
                <div>
                    {reportItems}
                    <DataSourceCollectionControl dataSourceAttributes={dataSources} state={reportState} urlParams={urlParams}
                                                 reportAttributes={reportAttributes} onDataSourceChange={this.handleListenDataSourceChange.bind(this)}/>
                </div>
            )
        }

        return (
            <div className="v-position-absolute" ref="view_report" 
                onMouseDown={this.handleListenMouseDown.bind(this)}
                onMouseUp={this.handleListenMouseUp.bind(this)}
                onScroll={this.handleListenPageScroll.bind(this)}>
                <div className={isLoading ? "v-hide-container" : ''}>
                    {reportItems}
                </div>
                {
                    isRendering && 
                    <div className="v-spin-container">
                        <Spin/>
                    </div>
                }
                
                {
                    isLoading && <div className="v-canvas-component-container">
                        <LoadingControl isLoading={isLoading}/>
                    </div>
                }
                <div className="v-hide-container">
                    <DataSourceCollectionControl dataSourceAttributes={dataSources} state="export" urlParams={urlParams}
                                                reportAttributes={reportAttributes} onDataSourceChange={this.handleListenDataSourceChange.bind(this)}/>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedReportTplFlag = true;
        const {listPartsRequest,parts} = this.props;
        const { isArchive } = this.props.params;
        if(isArchive != "true"){
            this.$report = ReactDOM.findDOMNode(this.refs["view_report"]);
        }
        if(!parts || !parts.count()){
            listPartsRequest();
        }
        this.getReportsTemplate();
    }

    componentWillUnmount(){
        this.isMountedReportTplFlag = false;
    }

    handleListenMouseDown(e){
        this.noListenScroll = true;
        document.onselectstart = function(){
            return false;
        };
    }

    handleListenMouseUp(e){
        if(!this.isPageScroll && !this.noListenScroll){
            return;
        }
        this.noListenScroll = false;
        this.isPageScroll = false;
        const report = this.$report;
        this.handleScrollTopChange(report.scrollTop);
    }

    handleListenPageScroll(e){
        this.isPageScroll = true;
        if(this.noListenScroll){
            return;
        }
        e.preventDefault();
        e.stopPropagation();
        const scrollTop = e.target.scrollTop;
        this.handleScrollTopChange(scrollTop);
    }

    handleScrollTopChange(scrollTop){
        const { isArchive } = this.props.params;
        if(isArchive == "true"){
            return;
        }
        const { pageNum = 0 } = this.state;
        const nextPageNum = Math.ceil(scrollTop / (5 * 850));
        if(pageNum != nextPageNum && pageNum - 1 != nextPageNum && nextPageNum){
            this.setState({
                isRendering: true
            },() => {
                setTimeout(() => {
                    this.setState({
                        pageNum: nextPageNum,
                        isRendering: false
                    });
                },1000);
            });
        }
    }

    handleComponentDataLoaded(type){
        this.pageDataLoadCount = this.pageDataLoadCount - 1;

        let loadedPagesCount = this.loadedPagesCount || 0;
        this.loadedPagesCount = loadedPagesCount + 1;
        console.log(loadedPagesCount + " pages loaded.")

        console.log(22222,this.pageDataLoadCount,type);
        if(!this.pageDataLoadCount || this.pageDataLoadCount === 0){
            const {isArchive} = this.props.params || {};
            if(isArchive){
                console.log("All pages loaded. Preparing to archive.")
                setTimeout(() => {
                    this.createReportArchive();
                }, 10000);
            }else{
                window.dataLoadOverFlag = true;
            }
        }
    }

    handleListenDataSourceChange(dataSource){
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(dataSource,reportDataSources);
        if(!this._archiveDataRequestCount){
            this._archiveDataRequestCount = 0;
        }
        if(dataSource.status == 100){
            this._archiveDataRequestCount++;
        }else if(dataSource.status != 600){
            this._archiveDataRequestCount--;
        }
    }

    handleListenComponentDataRequest(componentData){
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(componentData,reportDataSources);
        if(!this._archiveDataRequestCount){
            this._archiveDataRequestCount = 0;
        }
        if(componentData.status == 100){
            this._archiveDataRequestCount++;
        }else if(componentData.status != 600){
            this._archiveDataRequestCount--;
        }
    }

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportId} = this.props.params || {};
        if(reportId && reportId != 'new'){
            this.setState({
                isLoading: true
            },() => {
                reportApi.getReportById(reportId).then(({response,body}) => {
                    if(this.isMountedReportTplFlag){
                        const {detail} = body.report || {};
                        const reportTpl = objectUtility.parseReportTemplateData(detail);
                        const {pages} = reportTpl || {};
                        this.pageDataLoadCount = pages ? pages.length : 0;
                        console.log(11111,this.pageDataLoadCount);

                        let urlParams = apiUtility.getParams() || {};
                        var pagesParam = urlParams.pages || "";
                        var pagesParamParts = pagesParam.split("-");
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
                            report: body.report,
                            reportTpl: reportTpl,
                        },() => {
                            this._listenReportArchiveRender && clearInterval(this._listenReportArchiveRender);
                            this._listenReportArchiveRender = setInterval(() => {
                                if(this._archiveDataRequestCount === 0){
                                    this.setState({
                                        isLoading: false,
                                        updateCurrentPage: !this.state.updateCurrentPage
                                    });
                                    clearInterval(this._listenReportArchiveRender);
                                }
                            },1000);
                        });
                    }
                }).catch(err => {
                    if(this.isMountedReportTplFlag){
                        setError && setError(err);
                        this.setState({
                            isLoading: false
                        });
                    }
                });
            });
        }
    }

    createReportArchive(){
        const urlParams = apiUtility.getParams() || {};
        const {setError} = this.props;
        const {reportId,isArchive} = this.props.params || {};
        const {report} = this.state;
        if(!isArchive || !report || !reportId){
            window.dataLoadOverFlag = true;
            return;
        }
        const {category,name,lastRevisionId} = report;
        if(!lastRevisionId){
            window.dataLoadOverFlag = true;
            return;
        }
        const dataSet = this.reportDataSources;
        const options = {
            name: urlParams.archiveName || name,
            category,
            detail: {dataSet},
            reportId: reportId,
            revisionId: lastRevisionId,
        };
        reportArchivesApi.createReportArchive(options).then(({response,body}) => {
            if(this.isMountedReportTplFlag){
                console.log("Report archive created.")
                window.dataLoadOverFlag = true;
            }
        }).catch(err => {
            if(this.isMountedReportTplFlag){
                window.dataLoadOverFlag = true;
                setError && setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: PreviewReportTemplatePage,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});