/**
 * Created by benyue.liu on 2017/7/11.
 */
import React, {Component} from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import * as reportArchivesApi from '../apis/reportArchivesApi';

class ArchivedReportDetailsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportTpl: null,
            isLoading: false
        };
    }

    render(){
        const {reportTpl,isLoading} = this.state;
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
                                                          index={index} state="export" pageSetting={pageInfo} mastPages={mastPages}/>);
        });
        if(isLoading){
            return (<div className="v-canvas-component-container">
                <LoadingControl isLoading={isLoading}/>
            </div>)
        }
        return (
            <div className="v-export-report">
                {reportItems}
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

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportArchiveId} = this.props.params || {};
        if(reportArchiveId != null){
            this.setState({
                isLoading: true
            },() => {
                reportArchivesApi.getReportArchiveDetails(reportArchiveId).then(({response,body}) => {
                    if(this.isMountedReportTplFlag){
                        const {detail} = body.reportArchive || {};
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

export default reduxUtility.connectComponent({
    component: ArchivedReportDetailsPage,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});