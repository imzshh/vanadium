/**
 * Created by benyue.liu on 2017/7/24.
 */
import React, {Component} from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';

import * as reportArchivesApi from '../apis/reportArchivesApi';

class ExportReportArchivePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportTpl: null
        };
    }

    render(){
        const {reportTpl} = this.state;
        let urlParams = apiUtility.getParams() || {};
        let paramsLength = (Object.keys(urlParams)).length;
        const {attributes,pages,dataSet,mastPages} = reportTpl || {};
        const reportAttributes = attributes && Object.assign({},attributes);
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
            reportItems.push(<ReportTemplateCanvasControl pageComponents={page.components} key={page.id} pageAttributes={pageAttributes}
                                                          reportAttributes={reportAttributes} params={urlParams} dataSource={dataSet}
                                                          index={index} isPaging={true} state="export" pageSetting={pageInfo} mastPages={mastPages}
                                                          onPageLoaded={this.handleComponentDataLoaded.bind(this)}/>);
        });
        return (
            <div className="v-export-report">
                {reportItems}
            </div>
        )
    }

    componentWillMount(){
        window.dataLoadOverFlag = false;
        this.pageDataLoadCount = 0;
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

    handleComponentDataLoaded(){
        this.pageDataLoadCount = this.pageDataLoadCount - 1;
        if(!this.pageDataLoadCount || this.pageDataLoadCount === 0){
            window.dataLoadOverFlag = true;
        }
    }

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportArchiveId} = this.props.params || {};
        if(reportArchiveId != null){
            reportArchivesApi.getReportArchiveDetails(reportArchiveId).then(({response,body}) => {
                if(this.isMountedReportTplFlag){
                    const {detail} = body.reportArchive || {};
                    const reportTpl = objectUtility.parseReportTemplateData(detail);
                    const {pages} = reportTpl || {};
                    let len = pages ? pages.length : 0;
                    if(len){
                        this.pageDataLoadCount = len;
                    }else{
                        window.dataLoadOverFlag = true;
                    }
                    this.setState({
                        reportTpl: reportTpl,
                    });
                }
            }).catch(err => {
                if(this.isMountedReportTplFlag){
                    window.dataLoadOverFlag = true;
                    setError && setError(err);
                }
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: ExportReportArchivePage,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});