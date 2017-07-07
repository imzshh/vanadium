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

class PreviewReportTemplatePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportTpl: null,
            reportDataSources: [],
            isLoading: false
        };
    }

    render(){
        const {reportTpl,reportDataSources,isLoading} = this.state;
        let urlParams = apiUtility.getParams() || {};
        let paramsLength = (Object.keys(urlParams)).length;
        const {attributes,pages,dataSources,mastPages} = reportTpl || {};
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
                                                          reportAttributes={reportAttributes} params={urlParams} dataSource={reportDataSources}
                                                          index={index} state="export" pageSetting={pageInfo} mastPages={mastPages}/>);
        });
        return (
            <div className="v-export-report">
                {
                    isLoading ? <div className="v-canvas-component-container">
                        <LoadingControl isLoading={isLoading}/>
                    </div> : reportItems
                }
                <div className="v-hide-div">
                    <DataSourceCollectionControl dataSourceAttributes={dataSources} dataSources={reportDataSources} state="export" urlParams={urlParams}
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

    handleListenDataSourceChange(dataSource){
        this.setState({
            reportDataSources: dataSource,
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