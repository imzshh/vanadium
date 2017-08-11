import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';


import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';

import * as reportArchivesApi from '../apis/reportArchivesApi';

class SingleArchivedReportDetailsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportTpl: null,
            isLoading: false
        };
    }

    render(){
        const {lang} = this.props;
        const {reportTpl, isLoading } = this.state;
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

        const page = pages && pages[0] || {};
        const pageAttributes = page.attributes && Object.assign({},page.attributes);

        const pageInfo = {pageNum: 1,total: pages && pages.length};
        if(paramsLength){
            pageAttributes && Object.keys(pageAttributes).forEach(pageItemKey => {
                const pageItem = pageAttributes[pageItemKey];
                const sourceFieldValue = urlParams[pageItem.sourceFieldName];
                if(pageItem.valueSource == 'queryString' && sourceFieldValue !== undefined){
                    pageItem.value = sourceFieldValue;
                }
            });
        }

        if(isLoading){
            return (<div className="v-single-canvas-component-container">
                <LoadingControl isLoading={isLoading}/>
            </div>)
        }

        return (
            <div className="v-view-report v-overflow-hidden">
                <div className="v-single-archive-page-content" style={{zoom: 862/1188}}>
                    <ReportTemplateCanvasControl pageComponents={page.components} key={page.id} pageAttributes={pageAttributes}
                                                          reportAttributes={reportAttributes} params={urlParams} dataSource={dataSet}
                                                          index={0} state="export" pageSetting={pageInfo} mastPages={mastPages}/>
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

    componentDidUpdate(nextProps,nextState){
        const {reportArchiveId} = this.props.params || {};
        const nextParams = nextProps.params || {};
        if(reportArchiveId != nextParams.reportArchiveId){
            this.getReportsTemplate();
        }
    }

    componentWillUnmount(){
        this.isMountedReportTplFlag = false;
    }

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportArchiveId} = this.props.params || {};
        if(reportArchiveId != null){
            this.setState({
                isLoading: true
            },() => {
                reportArchivesApi.getReportArchiveDetails(reportArchiveId).then(({response,body}) => {
                    if(this.isMountedReportTplFlag){
                        const {detail,name} = body.reportArchive || {};
                        const reportTpl = objectUtility.parseReportTemplateData(detail);
                        this.setState({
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
}

SingleArchivedReportDetailsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: SingleArchivedReportDetailsPage,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});