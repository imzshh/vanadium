/**
 * Created by benyue.liu on 2017/4/21.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Icon,Input,InputNumber,Modal,Tooltip,Select,message} from 'antd';
const Option = Select.Option;
const confirm = Modal.confirm;
import uuid from 'node-uuid';
import * as reportApi from '../apis/reportApi';
import * as objectUtility from '../utilities/objectUtility';

class ReportHeaderToolControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportName: props.name || ''
        };
        this.isSaveReportFinishedFlag = true;
    }

    render(){
        const {lang,reportTpl,pageId,state,parts,appState} = this.props;
        const {partId} = this.props.params;
        const {reportName} = this.state;
        const {pages} = reportTpl || {};
        let pageCount = 0;
        let pageNum = 1;
        if(pages && pageId) {
            Object.keys(pages).forEach((key,index) => {
                pageCount++;
                if("_"+pageId == key){
                    pageNum = index + 1;
                }
            });
        }
        const part = partId && parts.getById(partId);
        const hasTemplateManagementPermission = part && webtopUtility.hasPermissionOfTemplateManagement(appState,part);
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
                {
                    hasTemplateManagementPermission ? <li onClick={this.handleEditReport.bind(this)}>
                        <Tooltip placement="top" title={lang.edit}>
                            <Icon type="edit"/>
                        </Tooltip>
                    </li> : ''
                }
                <li onClick={this.handleExportReport.bind(this)}>
                    <Tooltip placement="top" title={lang.export}>
                        <Icon type="export"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleViewReport.bind(this)}>
                    <Tooltip placement="top" title={lang.view}>
                        <Icon type="eye"/>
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
        const {reportTpl,onSave} = this.props;
        const {partId} = this.props.params;
        if(!this.isSaveReportFinishedFlag){
            return null;
        }
        this.isSaveReportFinishedFlag = false;
        const {lang} = this.props;
        const {reportName} = this.state;
        if(!reportName){
            message.error(lang.nameNotNull);
            this.isSaveReportFinishedFlag = true;
            return false;
        }
        const detail = this.parseReportTpl(reportTpl);
        const options = {
            category: "PartReport",
            detail: detail,
            name: reportName,
            targetId: partId,
            targetType: "part"
        };
        onSave && onSave(options);
    }

    parseReportTpl(reportTpl){
        let report = {};
        if(reportTpl){
            const {pages,attributes,dataSources} = reportTpl;
            const attributeList = [];
            const dataSourceList = [];
            const pageList = [];
            attributes && Object.keys(attributes).forEach(attrKey => {
                attributeList.push(attributes[attrKey]);
            });
            dataSources && Object.keys(dataSources).forEach(dataKey => {
                const dataSource = dataSources[dataKey];
                const dataAttributes = dataSource.attributes;
                const dataAttributeList = [];
                dataAttributes && Object.keys(dataAttributes).forEach(dataAttrKey => {
                    dataAttributeList.push(dataAttributes[dataAttrKey]);
                });
                dataSource.attributes = dataAttributeList;
                dataSourceList.push(dataSource);
            });
            pages && Object.keys(pages).forEach(pageKey => {
                const page = pages[pageKey];
                const components = page.components;
                const pageAttributes = page.attributes;
                const componentList = [];
                const pageAttributeList = [];
                components && Object.keys(components).forEach(componentKey => {
                    const component = components[componentKey];
                    const componentAttributes = component.attributes;
                    const componentAttributeList = [];
                    componentAttributes && Object.keys(componentAttributes).forEach(cPageAttrKey => {
                        componentAttributeList.push(componentAttributes[cPageAttrKey]);
                    });
                    component.attributes = componentAttributeList;
                    componentList.push(component);
                });
                pageAttributes && Object.keys(pageAttributes).forEach(pageAttrKey => {
                    pageAttributeList.push(pageAttributes[pageAttrKey]);
                });
                page.components = componentList;
                page.attributes = pageAttributeList;
                pageList.push(page);
            });
            report = {pages:pageList,attributes:attributeList,dataSources:dataSourceList};
        }
        return report;
    }

    handleEditReport(){
        const {router,params} = this.props;
        const {reportId,partId,regionId} = params || {};
        if(reportId && reportId != 'new'){
            let editReportUrl = `/reports/${reportId}/edit`;
            if(partId){
                editReportUrl = `parts/${partId}/reports/${reportId}/edit`;
                if(regionId){
                    editReportUrl = `parts/${partId}/regions/${regionId}/reports/${reportId}/edit`;
                }
            }
            router && router.push(editReportUrl);
        }
    }

    handleViewReport(){
        const {router,params} = this.props;
        if(params && params.reportId){
            const href = this.parseExportReportUrlParams();
            let exportUrl = `/exportReports/reportTemplate/${params.reportId}`;
            if(href){
                exportUrl = exportUrl + '?' + href;
            }
            router.push(exportUrl);
            return false;
        }
    }

    handleExportReport(){
        const {params,state} = this.props;
        if(state == 'view'){
            const {reportId} = params;
            const queryString = this.parseExportReportUrlParams();
            const protocol = location.protocol;
            const host = location.host;
            let reportUrl = `/app/#/exportReports/reportTemplate/${reportId}`;
            if(queryString){
                reportUrl = `${reportUrl}?${queryString}`;
            }
            if(host){
                reportUrl = `${host}` + reportUrl;
                if(protocol){
                    reportUrl = `${protocol}//` + reportUrl;
                }
            }
            let exportPdfUrl = `/export/pdf?url=${encodeURIComponent(reportUrl)}`;
            if(host){
                exportPdfUrl = `${host}` + exportPdfUrl;
                if(protocol){
                    exportPdfUrl = `${protocol}//` + exportPdfUrl;
                }
            }
            location.href = exportPdfUrl;
        }
    }

    parseExportReportUrlParams(){
        const {reportTpl} = this.props;
        const {attributes,pages} = reportTpl || {};
        const urlParams = {};
        attributes && Object.keys(attributes).forEach(key => {
            const reportAttr = attributes[key];
            if(reportAttr.valueSource == 'queryString'){
                urlParams[reportAttr.sourceFieldName] = reportAttr.value;
            }
        });
        if(pages){
            Object.keys(pages).forEach(itemKey => {
                const item = pages[itemKey];
                let pageAttributes = item.attributes;
                pageAttributes && Object.keys(pageAttributes).forEach(pageAttrKey => {
                    const pageAttr = pageAttributes[pageAttrKey];
                    if(pageAttr.valueSource == 'queryString'){
                        urlParams[pageAttr.sourceFieldName] = pageAttr.value;
                    }
                });
            });
        }

        return objectUtility.serializeToFormUrlencoded(urlParams);
    }

    handleUpReportPage(){
        const {reportTpl,pageId,pageComponents} = this.props;
        const {pages} = reportTpl || {};
        if(pages && pageId){
            let upIndex = 0,total = 0,currentPage = null;
            const pagesJson = Object.assign({},pages);
            const keys = Object.keys(pagesJson);
            keys.forEach((itemKey,index) => {
                const item = pagesJson[itemKey];
                total++;
                if(pageId == item.id){
                    upIndex = index ? index - 1 : 0;
                    item.components = pageComponents;
                    pagesJson[itemKey] = item;
                }
            });
            if(keys[upIndex]){
                currentPage = pagesJson[keys[upIndex]];
            }
            if(upIndex >= 0){
                const report = Object.assign({},reportTpl,{pages: pagesJson});
                this.handleChangeReport(report,currentPage,{total:total || 1,pageNum:upIndex+1});
            }
        }
    }

    handleDownReportPage(){
        const {reportTpl,pageId,pageComponents} = this.props;
        const {pages} = reportTpl || {};
        if(pages && pageId){
            const pagesJson = Object.assign({},pages);
            let nextIndex = 0;
            let total = 0;
            let currentPage = null;
            Object.keys(pagesJson).forEach((itemKey,index) => {
                const item = pagesJson[itemKey];
                total++;
                if(pageId == item.id){
                    nextIndex = index + 1;
                    item.components = pageComponents;
                    pagesJson[itemKey] = item;
                }
                if(nextIndex == index){
                    currentPage = item;
                }
            });
            if(total >= nextIndex + 1){
                const report = Object.assign({},reportTpl,{pages: pagesJson});
                this.handleChangeReport(report,currentPage,{total:total || 1,pageNum:nextIndex+1});
            }
        }
    }

    handleJumpToPage(value){
        const {reportTpl,pageComponents,pageId} = this.props;
        const {pages} = reportTpl || {};
        if(pages && value){
            const pagesJson = Object.assign({},pages);
            let currentPage = null;
            let total = 0;
            Object.keys(pagesJson).forEach((itemKey,index) => {
                const item = pagesJson[itemKey];
                total++;
                if(pageId == item.id){
                    item.components = pageComponents;
                    pagesJson[itemKey] = item;
                }
                if(index == value - 1){
                    currentPage = item;
                }
            });
            const report = Object.assign({},reportTpl,{pages: pagesJson});
            this.handleChangeReport(report,currentPage,{total:total || 1,pageNum:value});
        }
    }

    handleAddReportPage(){
        const {reportTpl,pageComponents,pageId} = this.props;
        const {pages} = reportTpl || {};
        let pagesJson = {};
        let total = 1;
        if(pages){
            total = Object.keys(pages).length || 1;
            pagesJson = Object.assign({},pages);
            if(pagesJson["_"+pageId]){
                pagesJson["_"+pageId].components = pageComponents;
            }
        }
        let id = uuid.v1();
        const newPage = {
            id: id,
            attributes: {},
            components: {}
        };
        pagesJson["_"+id] = newPage;
        const report = Object.assign({},reportTpl,{pages: pagesJson});
        this.handleChangeReport(report,newPage,{total:total,pageNum:total});
    }

    handleDeleteReportPage(){
        const {lang,reportTpl,pageId} = this.props;
        const {pages} = reportTpl || {};
        confirm({
            title: lang.sureDeleteReportPage,
            onOk: () => {
                if(pages && pageId){
                    const pagesJson = {};
                    let page = null;
                    let total = 0;
                    Object.keys(pages).forEach((key,index) => {
                        if(key != "_"+pageId){
                            pagesJson[key] = pages[key];
                            if(total == 0){
                                page = pages[key];
                            }
                            total++;
                        }
                    });
                    if(total){
                        const report = Object.assign({},reportTpl,{pages: pagesJson});
                        this.handleChangeReport(report,page,{total:total || 1,pageNum:1});
                    }
                }
            },
            onCancel() {},
        });
    }

    handleChangeReport(report,page,info){
        const {onPage} = this.props;
        onPage && onPage(report,page,info);
    }
}

export default reduxUtility.connectComponent({
    component: ReportHeaderToolControl,
    stateProps: [
        'lang',
        'appState',
        'parts'
    ],
    actionProps: [
        'setError'
    ]
});