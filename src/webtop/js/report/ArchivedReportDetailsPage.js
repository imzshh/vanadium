/**
 * Created by benyue.liu on 2017/7/11.
 */
import React, {Component} from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import FontAwesome from 'FontAwesome';
import LoadingControl from './LoadingControl';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import * as reportArchivesApi from '../apis/reportArchivesApi';

import { Tooltip } from 'antd';

class ArchivedReportDetailsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportTpl: null,
            reportShowType: 'turnPage',
            pageListVisible: false,
            pageIndex: 0,
            reportName: '',
            isLoading: false
        };
    }

    render(){
        const {lang} = this.props;
        const {reportTpl, isLoading, reportName, reportShowType, pageIndex = 0, pageListVisible, reportZoom} = this.state;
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
        const reportNameItems = [];
        const pageLength = pages && pages.length || 1;
        pages && pages.forEach((page,index) => {
            const pageAttributes = page.attributes && Object.assign({},page.attributes);

            if(pageListVisible && reportShowType == 'turnPage'){
                const pageName = page.pageName && page.pageName.value;
                const itemClassName = index == pageIndex ? "v-archive-page-menu-item v-archive-page-menu-item-selected" : "v-archive-page-menu-item";
                reportNameItems.push(<div className={itemClassName} onClick={() => this.handleSwitchPageNum(index)}>
                    {pageName || lang.definePageName(index + 1)}
                </div>);
            }

            if(reportShowType == 'turnPage' && pageIndex != index){
                return;
            }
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
            reportItems.push(<ReportTemplateCanvasControl pageComponents={page.components} key={page.id} pageAttributes={pageAttributes}
                                                          reportAttributes={reportAttributes} params={urlParams} dataSource={dataSet}
                                                          index={index} state="export" pageSetting={pageInfo} mastPages={mastPages}/>);

            reportItems.push(<div className="v-report-canvas-placeholder"></div>);
        });

        if(isLoading){
            return (<div className="v-canvas-component-container">
                <LoadingControl isLoading={isLoading}/>
            </div>)
        }

        const scrollBtnStyle = reportShowType == 'scroll' ? "v-archive-setting-font v-item-text-selected" : "v-archive-setting-font";
        const turnPageBtnStyle = reportShowType == 'turnPage' ? "v-archive-setting-font v-item-text-selected" : "v-archive-setting-font";

        let pageUpStyle = 'v-archive-setting-icon';
        if(pageIndex == 0 || reportShowType == 'scroll'){
            pageUpStyle = 'v-archive-setting-icon v-handle-not-allowed';
        }

        let pageDownStyle = 'v-archive-setting-icon';
        if(pageIndex == pageLength - 1 || reportShowType == 'scroll'){
            pageDownStyle = "v-archive-setting-icon v-handle-not-allowed";
        }

        return (
            <div className="v-view-report v-overflow-hidden">
                <div className="v-report-archives-header">
                    <div className="v-archive-setting-container">
                        <ul className="v-archive-setting-list">
                            <li className="v-archive-setting-item" onClick={this.handleSwitchToScroll.bind(this)}>
                                <div className={scrollBtnStyle}>
                                    {lang.scroll}
                                </div>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleSwitchToTurnPage.bind(this)}>
                                <div className={turnPageBtnStyle}>
                                    {lang.turnPage}
                                </div>
                            </li>
                            <li className="v-archive-setting-item">
                                <div className="v-separate-line-vertical"></div>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleArchivesPageUp.bind(this)}>
                                <Tooltip placement="top" title={lang.previousPage}>
                                    <div className={pageUpStyle}>
                                        <FontAwesome type="arrow-up"/>
                                    </div>
                                </Tooltip>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleArchivesPageDown.bind(this)}>
                                <Tooltip placement="top" title={lang.nextPage}>
                                    <div className={pageDownStyle}>
                                        <FontAwesome type="arrow-down"/>
                                    </div>
                                </Tooltip>
                            </li>
                            <li className="v-archive-setting-item">
                                <div className="v-separate-line-vertical"></div>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleEnlargeReport.bind(this)}>
                                <Tooltip placement="top" title={lang.enlarge}>
                                    <div className="v-archive-setting-icon">
                                        <FontAwesome type="search-plus"/>
                                    </div>
                                </Tooltip>
                            </li>
                            <li className="v-archive-setting-item" onClick={this.handleShrinkReport.bind(this)}>
                                <Tooltip placement="top" title={lang.shrink}>
                                    <div className="v-archive-setting-icon">
                                        <FontAwesome type="search-minus"/>
                                    </div>
                                </Tooltip>
                            </li>
                        </ul>
                    </div>
                    <div className="v-archive-page-button" onClick={this.handleTriggerShowPageList.bind(this)}>
                        <div className={reportShowType == 'turnPage' ? "v-archive-setting-icon" : "v-archive-setting-icon v-handle-not-allowed"}>
                            <FontAwesome type="copy"/>
                        </div>
                    </div>
                    <div className="v-archive-page-title">
                        {reportName}
                    </div>
                </div>
                <div className={pageListVisible ? "v-archive-page-menu" : "v-hide-div"}>
                    {reportNameItems}
                </div>
                <div className="v-archive-page-content" style={{zoom: reportZoom}}>
                    {reportItems}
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

    handleSwitchPageNum(index){
        this.setState({
            pageIndex: index
        });
    }

    handleTriggerShowPageList(){
        const {pageListVisible, reportShowType} = this.state;
        if(reportShowType != 'turnPage'){
            return;
        }
        this.setState({
            pageListVisible: !pageListVisible
        });
    }

    handleEnlargeReport(){
        const {reportZoom = 1} = this.state;
        this.setState({
            reportZoom: reportZoom + 0.1
        });
    }

    handleShrinkReport(){
        const {reportZoom = 1} = this.state;
        const currentZoom = reportZoom - 0.1;
        this.setState({
            reportZoom: currentZoom < 0 ? reportZoom : currentZoom
        });
    }

    handleArchivesPageUp(){
        const {pageIndex = 0, reportShowType} = this.state;
        if(reportShowType == 'scroll'){
            return;
        }
        if(pageIndex > 0){
            this.setState({
                pageIndex: pageIndex - 1
            });
        }
    }

    handleArchivesPageDown(){
        const {reportTpl, pageIndex = 0, reportShowType} = this.state;
        if(reportShowType == 'scroll'){
            return;
        }
        const { pages } = reportTpl || {};
        const pageLength = pages && pages.length;
        if(pageLength && pageIndex < pageLength - 1){
            this.setState({
                pageIndex: pageIndex + 1
            });
        }
    }

    handleSwitchToScroll(){
        this.setState({
            reportShowType: 'scroll',
            pageListVisible: false
        });
    }

    handleSwitchToTurnPage(){
        this.setState({
            reportShowType: 'turnPage'
        });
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
                            reportName: name,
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