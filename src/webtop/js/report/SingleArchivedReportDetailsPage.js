import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import { Tabs } from "antd";
const TabPane = Tabs.TabPane;

import * as reportArchivesApi from '../apis/reportArchivesApi';

class SingleArchivedReportDetailsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportTpl: null,
            isLoading: false,
            tabSelectedKey: ''
        };
    }

    render(){
        const {lang} = this.props;
        const {reportTpl, isLoading, tabSelectedKey } = this.state;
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

        if(isLoading){
            return (<div className="v-single-archive-page">
                <LoadingControl isLoading={isLoading}/>
            </div>)
        }

        return (
            <div className="v-single-archive-page">
                <div className="v-tabs">
                    <Tabs activeKey={tabSelectedKey + ''}>
                        {
                            pages && pages.map((page,index) => {
                                const pageAttributes = page.attributes && Object.assign({},page.attributes);
                                const pageInfo = {pageNum: index+1,total: pages.length};
                                if(paramsLength){
                                    pageAttributes && Object.keys(pageAttributes).forEach(pageItemKey => {
                                        const pageItem = pageAttributes[pageItemKey];
                                        const sourceFieldValue = urlParams[pageItem.sourceFieldName];
                                        if(pageItem.valueSource == 'queryString' && sourceFieldValue !== undefined){
                                            pageItem.value = sourceFieldValue;
                                        }
                                    });
                                }
                                return <TabPane tab={page.name} key={page.id}>
                                    <div className="v-canvas-normal" style={{zoom: 862/1188}}>
                                        <ReportTemplateCanvasControl pageComponents={page.components} pageAttributes={pageAttributes}
                                                        reportAttributes={reportAttributes} params={urlParams} dataSource={dataSet}
                                                        index={index} state="export" pageSetting={pageInfo} mastPages={mastPages}/> 
                                    </div> 
                                </TabPane>
                            })
                        }
                    </Tabs>
                </div>
                <ul className="v-tabs-footer">
                    {
                        pages && pages.map(tab => {
                            let liClassName = "v-tabs-item";
                            if(tab.id == tabSelectedKey){
                                liClassName = "v-tabs-item v-tabs-item-selected";
                            }
                            return <li key={tab.id} className={liClassName} onClick={(e) => this.handleSwitchTab(e,tab || {})}></li>
                        })
                    }
                </ul>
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
        this.tabsSwitchInterval && clearInterval(this.tabsSwitchInterval);
    }

    handleSwitchTab(e,item){
        this.setState({
            tabSelectedKey: item.id
        });
    }

    listenSetInterval(reportTpl){
        const { pages=[] } = reportTpl || {};
        const total = pages.length;
        if(total){
            this.tabsSwitchInterval && clearInterval(this.tabsSwitchInterval);
            this.tabsSwitchInterval = setInterval(() => {
                const { tabSelectedKey } = this.state;
                let currentIndex = pages.findIndex(item => item.id == tabSelectedKey);
                currentIndex = currentIndex > -1 && currentIndex < total - 1 ? currentIndex + 1 : 0;
                const { id } = pages[currentIndex] || {};
                this.setState({
                    tabSelectedKey: id
                });
            },5000);
        }
    }

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportArchiveId} = this.props.params || {};
        if(reportArchiveId != null){
            this.setState({
                isLoading: true
            },() => {
                let reportTemplate = null;
                reportArchivesApi.getReportArchiveDetails(reportArchiveId).then(({response,body}) => {
                    if(this.isMountedReportTplFlag){
                        const {detail,name} = body.reportArchive || {};
                        const reportTpl = objectUtility.parseReportTemplateData(detail);
                        const { pages=[] } = reportTpl || {};
                        reportTemplate = reportTpl;
                        this.setState({
                            reportTpl: reportTpl,
                            tabSelectedKey: pages[0] && pages[0].id || '',
                            isLoading: false
                        });
                    }
                }).then(() => {
                    this.listenSetInterval(reportTemplate);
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