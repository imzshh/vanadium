/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, {Component, PropTypes} from 'react';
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
            pageInfo: {},
            pageDataSource: []
        };
    }

    render(){
        const {reportTpl,pageDataSource,pageInfo} = this.state;
        let urlParams = apiUtility.getParams() || {};
        let paramsLength = (Object.keys(urlParams)).length;
        const {attributes,pages,dataSources} = reportTpl || {};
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
        pages && Object.keys(pages).forEach((pageKey,index) => {
            const page = pages[pageKey];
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
            reportItems.push(<ReportTemplateCanvasControl page={page.components} key={page.id} pageAttributes={pageAttributes}
                                                          reportAttributes={attributes} params={urlParams} dataSource={pageDataSource}
                                                          index={index} isPaging={true} state="export" pageSetting={pageInfo}
                                                          onLoaded={this.handleComponentDataLoaded.bind(this)}/>);
            if(!paramsLength && pageInfo.total && index < pageInfo.total - 1){
                reportItems.push(<div className="v-report-canvas-placeholder" key={index}></div>);
            }
        });
        return (
            <div className="v-export-report">
                {reportItems}
                <div className="v-hide-div">
                    <DataSourceCollectionControl dataSources={dataSources} sourceData={pageDataSource} state="view"
                                                 onDataSourceChange={this.handleListenDataSourceChange.bind(this)}/>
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

    componentWillUpdate(nextProps,nextState){
        const {reportTpl} = nextState;
        if(reportTpl != this.state.reportTpl){
            const {pages} = reportTpl || {};
            let len = pages ? (Object.keys(pages)).length : 0;
            if(len){
                this.pageDataLoadCount = len;
            }else{
                window.dataLoadOverFlag = true;
            }
        }
    }

    componentWillUnmount(){
        this.isMountedReportTplFlag = false;
    }

    handleListenDataSourceChange(dataSource){
        this.setState({
            pageDataSource: dataSource,
        });
    }

    handleComponentDataLoaded(){
        this.pageDataLoadCount = this.pageDataLoadCount - 1;
        console.log("pageDataLoadCount",this.pageDataLoadCount);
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
                    let reports = detail && detail.pages;
                    this.setState({
                        reportTpl: reportTpl,
                        pageInfo: {total: reports.length || 1,pageNum:1}
                    });
                }
            }).catch(err => {
                if(this.isMountedReportTplFlag){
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