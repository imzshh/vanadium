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
            report: [],
            reportName: '',
            pageComponents: [],
            pageId: '',
            selectedTabKey: 'report',
            currentComponent: null,
            reportFormItems: [],
            pageFormItems: [],
            pageDataSource: [],
            dataSourceConfigs: [],
            currentPageInfo: null
        };
    }

    render(){
        const {params} = this.props;
        let urlParams = apiUtility.getParams() || {};
        const {report,pageComponents,pageId,reportName,currentComponent,reportFormItems,pageFormItems,selectedTabKey,pageDataSource,
            dataSourceConfigs,currentDataSourceConfig,currentPageInfo} = this.state;
        const {zoom} = objectUtility.integratedReportComponentData({component: {attributes: reportFormItems}});
        const reportAttributes = reportFormItems ? [].concat(reportFormItems) : [];
        const pageAttributes = pageFormItems ? [].concat(pageFormItems) : [];
        if((Object.keys(urlParams)).length){
            reportAttributes && reportAttributes.forEach(reportItem => {
                const sourceFieldValue = urlParams[reportItem.sourceFieldName];
                if(reportItem.valueSource == 'queryString' && sourceFieldValue !== undefined){
                    reportItem.value = sourceFieldValue;
                }
            });
            pageAttributes && pageAttributes.forEach(pageItem => {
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
                            <ReportHeaderToolControl report={report} page={pageComponents} pageId={pageId} params={params}
                                                     router={this.context.router} name={reportName} state='view' dataSourceConfigs={dataSourceConfigs}
                                                     reportAttributes={reportAttributes} pageAttributes={pageAttributes}
                                                     onChangeReport={this.handleChangeCurrentReport.bind(this)}/>
                        </div>
                        <div className="v-make-report-content">
                            <div className="v-report-canvas">
                                <div className="v-report-canvas-content">
                                    <div className="v-canvas-component-container" style={{zoom: zoom || 1}}>
                                        <ReportTemplateCanvasControl state="view" page={pageComponents} pageSetting={currentPageInfo} onSelect={this.handleSelectComponent.bind(this)}
                                                                     reportAttributes={reportAttributes} pageAttributes={pageAttributes} params={urlParams}
                                                                     dataSource={pageDataSource} onPage={this.handleGetCurrentPageInfo.bind(this)}/>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="v-make-report-set">
                            <ReportParamsSetBox component={currentComponent} state="view" selectKey={selectedTabKey}
                                                reportFormItems={reportAttributes} pageFormItems={pageAttributes}
                                                dataSource={pageDataSource} dataSourceConfig={currentDataSourceConfig}
                                                onReportChange={this.handleReportFormParamsChange.bind(this)}
                                                onPageChange={this.handlePageFormParamsChange.bind(this)}
                                                onComponentChange={this.handleComponentFormParamsChange.bind(this)}
                                                onDataSourceChange={this.handleDataSourceFormParamsChange.bind(this)}
                                                onTabChange={this.handleTabChange.bind(this)}/>
                        </div>
                    </div>
                    <div className="v-view-report-data-source">
                        <DataSourceCollectionControl dataSources={dataSourceConfigs} report={report} sourceData={pageDataSource} state="view"
                                                     onDataSourceChange={this.handleListenDataSourceChange.bind(this)}
                                                     onChange={this.handleListenDataSourceSelect.bind(this)}/>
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

    handleGetCurrentPageInfo(page){
        this.setState({
            currentPageInfo: page
        });
    }

    handleReportFormParamsChange(formItems){
        this.setState({
            reportFormItems: formItems
        });
    }

    handleDataSourceFormParamsChange(formItems){
        const {dataSourceConfigs,currentDataSourceConfig} = this.state;
        const {id} = currentDataSourceConfig || {};
        let configs = dataSourceConfigs ? [].concat(dataSourceConfigs) : [];
        configs.forEach(item => {
            if(item.id == id){
                item.attributes = formItems;
            }
        });
        this.setState({
            dataSourceConfigs: configs,
        });
    }

    handleListenDataSourceSelect(configs,config){
        this.setState({
            dataSourceConfigs: configs,
            currentDataSourceConfig: config,
            selectedTabKey: 'dataSource',
        });
    }

    handleListenDataSourceChange(dataSource){
        this.setState({
            pageDataSource: dataSource,
        });
    }

    handlePageFormParamsChange(formItems){
        this.setState({
            pageFormItems: formItems
        });
    }

    handleComponentFormParamsChange(formItems){
        const {pageComponents,currentComponent} = this.state;
        if(formItems && currentComponent){
            const {id} = currentComponent || {};
            const newList = pageComponents ? [].concat(pageComponents) : [];
            let selectComponent = null;
            newList && newList.forEach(item => {
                if(id == item.id){
                    item.attributes = formItems;
                    selectComponent = item;
                }
            });
            this.setState({
                pageComponents: newList,
                currentComponent: selectComponent
            });
        }
    }

    handleTabChange(selectedTabKey){
        this.setState({
            selectedTabKey: selectedTabKey
        });
    }

    handleSelectComponent(e,item){
        this.setState({
            currentComponent: item,
            selectedTabKey: 'component'
        });
    }

    handleChangeCurrentReport(report,item){
        this.setState({
            pageComponents: item.components,
            pageFormItems: item.attributes,
            pageId: item.id
        });
    }

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportId} = this.props.params || {};
        if(reportId && reportId != 'new'){
            reportApi.getReportById(reportId).then(({response,body}) => {
                if(this.isMountedReportFlag){
                    const {detail,name} = body.report || {};
                    const {pages = [],attributes,dataSources} = detail || {};
                    const item = pages && pages.length ? pages[0] : null;
                    this.setState({
                        currentPageInfo: {total: pages.length || 1,pageNum:1},
                        dataSourceConfigs: dataSources || [],
                        report: pages || [],
                        reportName: name,
                        reportFormItems: attributes || [],
                        pageFormItems: item ? item.attributes : [],
                        pageComponents: item ? item.components : [],
                        pageId: item ? item.id : ''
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