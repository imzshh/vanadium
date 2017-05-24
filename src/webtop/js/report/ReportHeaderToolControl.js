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
        const {lang,report,pageId,state} = this.props;
        const {reportName} = this.state;
        let pageCount = report ? report.length : 1;
        let pageNum = 1;
        if(report && pageId) {
            report.forEach((item,index) => {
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
        const {report,page,pageId,pageAttributes} = this.props;
        if(report && pageId){
            const reportList = [].concat(report);
            reportList.forEach(item => {
                if(pageId == item.id){
                    item.components = page;
                    item.attributes = pageAttributes;
                }
            });
            this.saveReportTemplate(reportList);
        }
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
        const {report,pageId,pageAttributes,reportAttributes} = this.props;
        const urlParams = {};
        reportAttributes && reportAttributes.forEach(reportAttr => {
            if(reportAttr.valueSource == 'queryString'){
                urlParams[reportAttr.sourceFieldName] = reportAttr.value;
            }
        });
        if(report){
            const reportList = [].concat(report);
            reportList.forEach(item => {
                let attributes = item.attributes;
                if(pageId == item.id){
                    attributes = pageAttributes;
                }
                attributes && attributes.forEach(pageAttr => {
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
        const {report,page,pageId,onPage} = this.props;
        if(report && pageId){
            let upIndex = 0;
            const reportList = [].concat(report);
            reportList.forEach((item,index) => {
                if(pageId == item.id){
                    item.components = page;
                    upIndex = index - 1;
                }
            });
            if(upIndex >= 0){
                this.handleChangeReport(reportList,report[upIndex]);
                onPage && onPage({total:reportList.length,pageNum:upIndex+1});
            }
        }
    }

    handleDownReportPage(){
        const {report,page,pageId,onPage} = this.props;
        if(report && pageId){
            let nextIndex = 0;
            const reportList = [].concat(report);
            const reportLength = report.length;
            reportList.forEach((item,index) => {
                if(pageId == item.id){
                    item.components = page;
                    nextIndex = index + 1;
                }
            });
            if(reportLength >= nextIndex + 1){
                this.handleChangeReport(reportList,report[nextIndex]);
                onPage && onPage({total:reportLength,pageNum:nextIndex+1});
            }
        }
    }

    handleJumpToPage(value){
        const {report,page,pageId} = this.props;
        if(report && value && report[value-1]){
            const reportList = [].concat(report);
            reportList.forEach(item => {
                if(pageId == item.id){
                    item.components = page;
                }
            });
            this.handleChangeReport(reportList,report[value-1]);
        }
    }

    handleAddReportPage(){
        const {report,page,pageId} = this.props;
        let reportList = [];
        if(report){
            reportList = [].concat(report);
            reportList.forEach(item => {
                if(item.id == pageId){
                    item.components = page;
                }
            });
        }
        const newPage = {
            id: uuid.v1(),
            attributes: [],
            components: []
        };
        reportList.push(newPage);
        this.handleChangeReport(reportList,newPage);
    }

    handleDeleteReportPage(){
        const {lang,report,pageId} = this.props;
        confirm({
            title: lang.sureDeleteReportPage,
            onOk: () => {
                if(report && pageId){
                    const reportList = [].concat(report);
                    reportList.forEach((item,index) => {
                        if(item.id == pageId){
                            reportList.splice(index,1);
                        }
                    });
                    this.handleChangeReport(reportList,reportList[0]);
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
        const {lang,reportAttributes,dataSourceConfigs} = this.props;
        const {reportId} = this.props.params || {};
        const {reportName} = this.state;
        if(!reportName){
            message.error(lang.nameNotNull);
            this.isSaveReportFinishedFlag = true;
            return false;
        }
        const options = {
            category: "ReportsTemplate",
            detail: {
                attributes: reportAttributes || [],
                dataSources: dataSourceConfigs || [],
                pages: reportTpl
            },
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
        const {router,setError,lang,listReportsTemplateRequest} = this.props;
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
        const {router,setError,lang,listReportsTemplateRequest} = this.props;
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