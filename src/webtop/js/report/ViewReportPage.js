/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import DataSourceCollectionControl from './DataSourceCollectionControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import ReportHeaderToolControl from './ReportHeaderToolControl';
import ReportParamsSetBox from './ReportParamsSetBox';
import * as reportApi from '../apis/reportApi';

class ViewReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportTpl: null,
            reportName: '',
            pageId: '',
            currentComponentKey: null,
            isUpdateFormParams: false,
            pageInfo: null
        };
    }

    render(){
        const {params} = this.props;
        let urlParams = apiUtility.getParams() || {};
        const {reportTpl,pageId,reportName,currentComponentKey,pageDataSource,pageInfo} = this.state;
        const {dataSources,attributes,pages} = reportTpl || {};
        const {zoom} = objectUtility.integratedReportComponentData({component: {attributes: attributes}});
        const reportAttributes = attributes ? Object.assign({},attributes) : null;
        let pageAttributes = null;
        let pageComponents = null;
        if(pages && pageId){
            pageAttributes = pages["_"+pageId] && pages["_"+pageId].attributes;
            pageComponents = pages["_"+pageId] && pages["_"+pageId].components;
        }
        if((Object.keys(urlParams)).length){
            reportAttributes && Object.keys(reportAttributes).forEach(reportItemKey => {
                const reportItem = reportAttributes[reportItemKey];
                const sourceFieldValue = urlParams[reportItem.sourceFieldName];
                if(reportItem.valueSource == 'queryString' && sourceFieldValue !== undefined){
                    reportItem.value = sourceFieldValue;
                }
            });
            pageAttributes && Object.keys(pageAttributes).forEach(pageItemKey => {
                const pageItem = pageAttributes[pageItemKey];
                const sourceFieldValue = urlParams[pageItem.sourceFieldName];
                if(pageItem.valueSource == 'queryString' && sourceFieldValue !== undefined){
                    pageItem.value = sourceFieldValue;
                }
            });
        }
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-view-report">
                        <div className="v-report-header">
                            <ReportHeaderToolControl reportTpl={reportTpl} pageComponents={pageComponents} pageId={pageId} params={params}
                                                     router={this.context.router} name={reportName} state='view'
                                                     onPage={this.handleChangeCurrentReport.bind(this)}/>
                        </div>
                        <div className="v-make-report-content">
                            <div className="v-report-canvas">
                                <div className="v-report-canvas-content">
                                    <div className="v-canvas-component-container" style={{zoom: zoom || 1}}>
                                        <ReportTemplateCanvasControl state="view" page={pageComponents} pageSetting={pageInfo} dataSource={pageDataSource}
                                                                     reportAttributes={reportAttributes} pageAttributes={pageAttributes} params={urlParams}
                                                                     onSelect={this.handleSelectComponent.bind(this)}/>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="v-make-report-set">
                            <ReportParamsSetBox selectedKey={currentComponentKey} state="view" reportTpl={reportTpl} pageId={pageId}
                                                dataSource={pageDataSource} onChange={this.handleComponentFormParamsChange.bind(this)}
                                                onTreeSelect={this.handleComponentTreeNodeSelect.bind(this)}
                                                onDataChange={this.handleDataSourceFormParamsChange.bind(this)}/>
                        </div>
                    </div>
                    <div className="v-hide-div">
                        <DataSourceCollectionControl dataSources={dataSources} report={reportTpl} sourceData={pageDataSource} state="view"
                                                     onDataSourceChange={this.handleListenDataSourceChange.bind(this)}/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedReportFlag = true;
        this.getReportsTemplate();
    }

    componentWillUnmount(){
        this.isMountedReportFlag = false;
    }

    handleComponentTreeNodeSelect(key){
        this.setState({
            currentComponentKey: key
        });
    }

    handleDataSourceFormParamsChange(dataSource){
        const {reportTpl,isUpdateFormParams} = this.state;
        const {dataSources} = reportTpl || {};
        let newDataSources = {};
        if(dataSources){
            newDataSources = Object.assign({},dataSources);
        }
        newDataSources["_"+dataSource.id] = dataSource;
        const tpl = reportTpl ? Object.assign({},reportTpl,{dataSources: newDataSources}) : {dataSources: newDataSources};
        this.setState({
            reportTpl: tpl,
            currentComponentKey: "_" + dataSource.id,
            isUpdateFormParams: !isUpdateFormParams
        });
    }

    handleListenDataSourceChange(dataSource){
        this.setState({
            pageDataSource: dataSource,
        });
    }

    handleComponentFormParamsChange(attrs,tabKey){
        const {currentComponentKey,pageId,reportTpl,isUpdateFormParams} = this.state;
        const tpl = Object.assign({},reportTpl);
        const {pages,dataSources} = tpl || {};
        if(tabKey == 'dataSources' && currentComponentKey){
            dataSources[currentComponentKey].attributes = attrs;
            tpl.dataSources = dataSources;
        }
        if(tabKey == 'components' && currentComponentKey){
            if(currentComponentKey == 'report_one'){
                tpl.attributes = attrs;
            }else if(currentComponentKey == 'current_page'){
                pages["_"+pageId].attributes = attrs;
                tpl.pages = pages;
            }else{
                const currentPage = pages["_"+pageId];
                const currentComponents = currentPage ? currentPage.components : {};
                if(currentComponentKey && currentComponents[currentComponentKey]){
                    currentComponents[currentComponentKey].attributes = attrs;
                    currentPage.components = currentComponents;
                    pages["_"+pageId] = currentPage;
                    tpl.pages = pages;
                }
            }
        }
        this.setState({
            reportTpl: tpl,
            isUpdateFormParams: !isUpdateFormParams
        });
    }

    handleSelectComponent(e,item){
        this.setState({
            currentComponentKey: "_"+item.id
        });
    }

    handleChangeCurrentReport(reportTpl,page,info){
        const {id} = page || {};
        const updateState = {
            reportTpl: reportTpl,
            pageId: id
        };
        if(info){
            updateState.pageInfo = info;
        }
        this.setState(updateState);
    }

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportId} = this.props.params || {};
        if(reportId && reportId != 'new'){
            reportApi.getReportById(reportId).then(({response,body}) => {
                if(this.isMountedReportFlag){
                    const {detail,name} = body.report || {};
                    const reportTpl = objectUtility.parseReportTemplateData(detail);
                    let reports = detail && detail.pages;
                    let pageId = null;
                    if(reports && reports.length){
                        pageId = reports[0].id;
                    }
                    this.setState({
                        reportTpl: reportTpl,
                        isUpdateFormParams: !this.state.isUpdateFormParams,
                        pageInfo: {total: reports.length || 1,pageNum:1},
                        reportName: name,
                        pageId: pageId
                    });
                }
            }).catch(err => {
                if(this.isMountedReportFlag){
                    setError && setError(err);
                }
            });
        }
    }
}

ViewReportPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ViewReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});