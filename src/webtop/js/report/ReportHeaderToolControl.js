/**
 * Created by benyue.liu on 2017/4/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Icon,Input,InputNumber,Modal,Tooltip,Select,message} from 'antd';
const Option = Select.Option;
const confirm = Modal.confirm;
import uuid from 'node-uuid';
import base64 from 'base-64';
import * as reportApi from '../apis/reportApi';

class ReportHeaderToolControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportName: props.name || ''
        };
        this.isSaveReportFinishedFlag = true;
    }

    render(){
        const {lang,reportTpl,pageId,state} = this.props;
        const {reportName} = this.state;
        const {pages} = reportTpl || {};
        let pageCount = pages ? pages.length : 1;
        let pageNum = 1;
        if(pages && pageId) {
            pages.forEach((item,index) => {
                if(pageId == item.id){
                    pageNum = index + 1;
                }
            });
        }
        if(state == 'view'){
            return <ul className="v-report-header-content">
                <li>
                    <label>{reportName}</label>
                </li>
                <li onClick={this.handleUpReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.previousPage}>
                        <Icon type="arrow-up"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleDownReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.nextPage}>
                        <Icon type="arrow-down"/>
                    </Tooltip>
                </li>
                <li>
                    <InputNumber min={1} max={pageCount} value={pageNum}
                                 onChange={this.handleJumpToPage.bind(this)}/>{`/${pageCount}`}
                </li>
                <li onClick={this.handleEditReport.bind(this)}>
                    <Tooltip placement="top" title={lang.edit}>
                        <Icon type="edit"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleExportReport.bind(this)}>
                    <Tooltip placement="top" title={lang.export}>
                        <Icon type="export"/>
                    </Tooltip>
                </li>
            </ul>;
        }
        return (
            <ul className="v-report-header-content">
                <li>
                    <label>{lang.name}：</label>
                    <Input value={reportName} style={{textAlign: 'left',width:200}}
                                 onChange={this.handleSettingReportName.bind(this)}/>
                </li>
                <li onClick={this.handleUpReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.previousPage}>
                        <Icon type="arrow-up"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleDownReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.nextPage}>
                        <Icon type="arrow-down"/>
                    </Tooltip>
                </li>
                <li>
                    <InputNumber min={1} max={pageCount} value={pageNum}
                                 onChange={this.handleJumpToPage.bind(this)}/>{`/${pageCount}`}
                </li>
                <li onClick={this.handleAddReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.addReportPage}>
                        <Icon type="plus"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleDeleteReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.deleteReportPage}>
                        <Icon type="delete"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleSaveReport.bind(this)}>
                    <Tooltip placement="top" title={lang.save}>
                        <Icon type="save"/>
                    </Tooltip>
                </li>
            </ul>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps){
        if(this.props.name != nextProps.name){
            this.setState({
                reportName: this.props.name
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSettingReportName(e){
        this.setState({
            reportName: e.target.value
        });
    }

    handleSaveReport(){
        const {reportTpl} = this.props;
        this.saveReportTemplate(reportTpl);
    }

    handleEditReport(){
        const {router,params} = this.props;
        const {reportId} = params || {};
        if(reportId && reportId != 'new'){
            router && router.push(`/reports/${reportId}/edit`);
        }
    }

    handleExportReport(){
        const {router,params,state} = this.props;
        // if(params && params.reportId){
        //     const href = this.parseExportReportUrlParams();
        //     let exportUrl = `/exportReports/reportTemplate/${params.reportId}`;
        //     if(href){
        //         exportUrl = exportUrl + '?' + href;
        //     }
        //     router.push(exportUrl);
        //     return false;
        // }
        if(state == 'view'){
            const {reportId} = params;
            const href = this.parseExportReportUrlParams();
            const http = location.protocol;
            const host = location.host;
            let url = `/app/#/exportReports/reportTemplate/${reportId}`;
            if(href){
                url = `${url}?${href}`;
            }
            if(host){
                url = `${host}` + url;
                if(http){
                    url = `${http}//` + url;
                }
            }
            let path = `/export/pdf?url=${encodeURIComponent(url)}`;
            if(host){
                path = `${host}` + path;
                if(http){
                    path = `${http}//` + path;
                }
            }
            location.href = path;
        }
    }

    parseExportReportUrlParams(){
        const {reportTpl} = this.props;
        const {attributes,pages} = reportTpl || {};
        const urlParams = {};
        attributes && attributes.forEach(reportAttr => {
            if(reportAttr.valueSource == 'queryString'){
                urlParams[reportAttr.sourceFieldName] = reportAttr.value;
            }
        });
        if(pages){
            const pageList = [].concat(pages);
            pageList.forEach(item => {
                let pageAttributes = item.attributes;
                pageAttributes && pageAttributes.forEach(pageAttr => {
                    if(pageAttr.valueSource == 'queryString'){
                        urlParams[pageAttr.sourceFieldName] = pageAttr.value;
                    }
                });
            });
        }
        let url = '';
        Object.keys(urlParams).forEach(key => {
            if(url){
                url = url + `&${key}=${urlParams[key]}`;
            }else{
                url = `${key}=${urlParams[key]}`;
            }
        });
        return url;
    }

    handleUpReportPage(){
        const {reportTpl,pageId,onPage} = this.props;
        const {pages} = reportTpl || {};
        if(pages && pageId){
            let upIndex = 0;
            const pageList = [].concat(pages);
            pageList.forEach((item,index) => {
                if(pageId == item.id){
                    upIndex = index - 1;
                }
            });
            if(upIndex >= 0){
                this.handleChangeReport(pageList,pages[upIndex]);
                onPage && onPage({total:pageList.length,pageNum:upIndex+1});
            }
        }
    }

    handleDownReportPage(){
        const {reportTpl,pageId,onPage} = this.props;
        const {pages} = reportTpl || {};
        if(pages && pageId){
            let nextIndex = 0;
            const pageList = [].concat(pages);
            const pageLength = pages.length;
            pageList.forEach((item,index) => {
                if(pageId == item.id){
                    nextIndex = index + 1;
                }
            });
            if(pageLength >= nextIndex + 1){
                this.handleChangeReport(pageList,pages[nextIndex]);
                onPage && onPage({total:pageLength,pageNum:nextIndex+1});
            }
        }
    }

    handleJumpToPage(value){
        const {reportTpl,page,pageId} = this.props;
        const {pages} = reportTpl || {};
        if(pages && value && pages[value-1]){
            const pageList = [].concat(pages);
            pageList.forEach(item => {
                // if(pageId == item.id){
                //     item.components = page;
                // }
            });
            this.handleChangeReport(pageList,pages[value-1]);
        }
    }

    handleAddReportPage(){
        const {reportTpl,page,pageId} = this.props;
        const {pages} = reportTpl || {};
        let pagesList = [];
        if(pages){
            pagesList = [].concat(pages);
            pagesList.forEach(item => {
                // if(item.id == pageId){
                //     item.components = page;
                // }
            });
        }
        const newPage = {
            id: uuid.v1(),
            attributes: [],
            components: []
        };
        pagesList.push(newPage);
        this.handleChangeReport(pagesList,newPage);
    }

    handleDeleteReportPage(){
        const {lang,reportTpl,pageId} = this.props;
        const {pages} = reportTpl || {};
        confirm({
            title: lang.sureDeleteReportPage,
            onOk: () => {
                if(pages && pageId){
                    const pageList = [].concat(pages);
                    pageList.forEach((item,index) => {
                        if(item.id == pageId){
                            pageList.splice(index,1);
                        }
                    });
                    this.handleChangeReport(pageList,pageList[0]);
                }
            },
            onCancel() {},
        });
    }

    handleChangeReport(report,page){
        const {onChangeReport} = this.props;
        onChangeReport && onChangeReport(report,page);
    }

    saveReportTemplate(reportTpl){
        if(!this.isSaveReportFinishedFlag){
            return null;
        }
        this.isSaveReportFinishedFlag = false;
        const {lang} = this.props;
        const {reportId} = this.props.params || {};
        const {reportName} = this.state;
        if(!reportName){
            message.error(lang.nameNotNull);
            this.isSaveReportFinishedFlag = true;
            return false;
        }
        const options = {
            category: "ReportsTemplate",
            detail: reportTpl,
            name: reportName,
            targetId: '',
            targetType: "report"
        };
        if(reportId && reportId != 'new'){
            options.id = reportId;
            this.updateReportTemplate(options);
        }else{
            this.createReportTemplate(options);
        }
    }

    createReportTemplate(options){
        const {setError,lang,listReportsTemplateRequest} = this.props;
        reportApi.createReport({report:options}).then(({request,body}) => {
            if(this.isMountedFlag){
                this.isSaveReportFinishedFlag = true;
                message.success(lang.addSuccessfully);
                webtopUtility.removeLocalStorageItem('report_template');
            }
        }).then(() => {
            listReportsTemplateRequest && listReportsTemplateRequest();
        }).catch(err => {
            if(this.isMountedFlag){
                this.isSaveReportFinishedFlag = true;
                message.error(lang.addFailed);
                setError && setError(err);
            }
        });
    }

    updateReportTemplate(options){
        const {setError,lang,listReportsTemplateRequest} = this.props;
        const reportId = options.id;
        reportApi.updateReport({report:options,reportId: reportId}).then(({request,body}) => {
            if(this.isMountedFlag){
                this.isSaveReportFinishedFlag = true;
                message.success(lang.editSuccessfully);
                webtopUtility.removeLocalStorageItem('report_template');
            }
        }).then(() => {
            listReportsTemplateRequest && listReportsTemplateRequest();
        }).catch(err => {
            if(this.isMountedFlag){
                this.isSaveReportFinishedFlag = true;
                message.error(lang.editFailed);
                setError && setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: ReportHeaderToolControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError',
        'listReportsTemplateRequest'
    ]
});