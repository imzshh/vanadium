/**
 * Created by benyue.liu on 2017/7/7.
 */
import React, {Component} from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import DataSourceCollectionControl from './DataSourceCollectionControl';
import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';

import * as reportApi from '../apis/reportApi';
import * as reportArchivesApi from '../apis/reportArchivesApi';

class PreviewReportTemplatePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            report: null,
            reportTpl: null,
            isLoading: false,
            updateCurrentPage: false
        };
        this.reportDataSources = [];
    }

    render(){
        const { isArchive } = this.props.params;
        const {reportTpl,isLoading} = this.state;
        let urlParams = apiUtility.getParams() || {};
        let paramsLength = (Object.keys(urlParams)).length;
        const {attributes,pages,dataSources,mastPages} = reportTpl || {};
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
        pages && pages.forEach((page,index) => {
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
            reportItems.push(<ReportTemplateCanvasControl pageComponents={page.components} key={page.id} pageAttributes={pageAttributes}
                                                          reportAttributes={reportAttributes} params={urlParams} dataSource={reportDataSources}
                                                          index={index} state={reportState} pageSetting={pageInfo} mastPages={mastPages}
                                                          onComponentData={this.handleListenComponentDataRequest.bind(this)}
                                                          onPageLoaded={this.handleComponentDataLoaded.bind(this)}/>);
            reportItems.push(<div className="v-report-canvas-placeholder"></div>);
        });

        if(isArchive == 'true'){
            return (
                <div>
                    {reportItems}
                    <DataSourceCollectionControl dataSourceAttributes={dataSources} state={reportState} urlParams={urlParams}
                                                 reportAttributes={reportAttributes} onDataSourceChange={this.handleListenDataSourceChange.bind(this)}/>
                </div>
            )
        }

        if(isLoading){
            return (<div className="v-canvas-component-container">
                <LoadingControl isLoading={isLoading}/>
            </div>)
        }
        
        return (
            <div className="v-export-report">
                {reportItems}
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
        if(!parts || !parts.count()){
            listPartsRequest();
        }
        this.getReportsTemplate();
    }

    componentWillUnmount(){
        this.isMountedReportTplFlag = false;
    }

    handleComponentDataLoaded(type){
        this.pageDataLoadCount = this.pageDataLoadCount - 1;
        console.log(22222,this.pageDataLoadCount,type);
        if(!this.pageDataLoadCount || this.pageDataLoadCount === 0){
            const {isArchive} = this.props.params || {};
            if(isArchive){
                this.createReportArchive();
            }else{
                window.dataLoadOverFlag = true;
            }
        }
    }

    handleListenDataSourceChange(dataSource){
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(dataSource,reportDataSources);
        this.setState({
            updateCurrentPage: !this.state.updateCurrentPage
        });
    }

    handleListenComponentDataRequest(componentData){
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(componentData,reportDataSources);
        this.setState({
            updateCurrentPage: !this.state.updateCurrentPage
        });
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
                        this.setState({
                            report: body.report,
                            reportTpl: reportTpl,
                            isLoading: false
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
        const {category,name,detail={},lastRevisionId} = report;
        if(!lastRevisionId){
            window.dataLoadOverFlag = true;
            return;
        }
        detail.dataSet = this.reportDataSources;
        const options = {
            name: urlParams.archiveName || name,
            category,
            detail: detail,
            reportId: reportId,
            revisionId: lastRevisionId,
        };
        reportArchivesApi.createReportArchive(options).then(({response,body}) => {
            if(this.isMountedReportTplFlag){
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