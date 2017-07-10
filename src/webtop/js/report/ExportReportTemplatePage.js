/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, {Component} from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import DataSourceCollectionControl from './DataSourceCollectionControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import * as reportApi from '../apis/reportApi';

class ExportReportTemplatePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportTpl: null,
            reportDataSources: []
        };
    }

    render(){
        const {reportTpl,reportDataSources} = this.state;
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
                                                          index={index} isPaging={true} state="export" pageSetting={pageInfo} mastPages={mastPages}
                                                          onComponentData={this.handleListenComponentDataRequest.bind(this)}
                                                          onPageLoaded={this.handleComponentDataLoaded.bind(this)}/>);
        });
        return (
            <div className="v-export-report">
                {reportItems}
                <div className="v-hide-div">
                    <DataSourceCollectionControl dataSourceAttributes={dataSources} dataSources={reportDataSources} state="export" urlParams={urlParams}
                                                 reportAttributes={reportAttributes} onDataSourceChange={this.handleListenDataSourceChange.bind(this)}/>
                </div>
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

    handleListenDataSourceChange(dataSource){
        this.setState({
            reportDataSources: dataSource,
        });
    }

    handleListenComponentDataRequest(componentData){
        const {reportDataSources} = this.state;
        let newDataSources = [];
        if(reportDataSources){
            newDataSources = [].concat(reportDataSources);
        }
        const currentComponentDataIndex = newDataSources.findIndex(item => item.id == componentData.id);
        if(currentComponentDataIndex == -1){
            newDataSources.push(componentData);
        }else{
            newDataSources[currentComponentDataIndex] = Object.assign({},newDataSources[currentComponentDataIndex],componentData)
        }
        this.setState({
            reportDataSources: newDataSources
        });
    }

    handleComponentDataLoaded(){
        this.pageDataLoadCount = this.pageDataLoadCount - 1;
        if(!this.pageDataLoadCount || this.pageDataLoadCount === 0){
            window.dataLoadOverFlag = true;
        }
    }

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportId} = this.props.params || {};
        if(reportId && reportId != 'new'){
            reportApi.getReportById(reportId).then(({response,body}) => {
                if(this.isMountedReportTplFlag){
                    const {detail} = body.report || {};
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
    component: ExportReportTemplatePage,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});