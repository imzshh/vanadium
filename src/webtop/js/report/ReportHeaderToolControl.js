/**
 * Created by benyue.liu on 2017/4/21.
 */
import React, {Component} from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Input,InputNumber,Modal,Tooltip,Menu,message} from 'antd';
const SubMenu = Menu.SubMenu;
const confirm = Modal.confirm;
import uuid from 'node-uuid';
import FontAwesome from '../components/FontAwesome';


class ReportHeaderToolControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportName: props.name || ''
        };
        this.isSaveReportFinishedFlag = true;
    }

    render(){
        const {lang,reportTpl,pageIndex,state,parts,appState} = this.props;
        const {partId} = this.props.params;
        const {reportName} = this.state;
        const {pages} = reportTpl || {};
        let pageCount = 1;
        let pageNum = 1;
        if(pages && pageIndex != null) {
            pageCount = pages.length || 1;
            pages.forEach((page,index) => {
                if(pageIndex == index){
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
                        <FontAwesome type="arrow-up"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleDownReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.nextPage}>
                        <FontAwesome type="arrow-down"/>
                    </Tooltip>
                </li>
                <li>
                    <InputNumber min={1} max={pageCount} value={pageNum}
                                 onChange={this.handleJumpToPage.bind(this)}/>{`/${pageCount}`}
                </li>
                {
                    hasTemplateManagementPermission ? <li onClick={this.handleEditReport.bind(this)}>
                        <Tooltip placement="top" title={lang.edit}>
                            <FontAwesome type="edit"/>
                        </Tooltip>
                    </li> : ''
                }
                <li onClick={this.handleExportReport.bind(this)}>
                    <Tooltip placement="top" title={lang.export}>
                        <FontAwesome type="share-square-o"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleViewReport.bind(this)}>
                    <Tooltip placement="top" title={lang.view}>
                        <FontAwesome type="eye"/>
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
                        <FontAwesome type="arrow-up"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleDownReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.nextPage}>
                        <FontAwesome type="arrow-down"/>
                    </Tooltip>
                </li>
                <li>
                    <InputNumber min={1} max={pageCount} value={pageNum}
                                 onChange={this.handleJumpToPage.bind(this)}/>{`/${pageCount}`}
                </li>
                <li onClick={this.handleAddReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.addReportPage}>
                        <FontAwesome type="plus"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleDeleteReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.deleteReportPage}>
                        <FontAwesome type="trash-o"/>
                    </Tooltip>
                </li>
                <li onClick={this.handleSaveReport.bind(this)}>
                    <Tooltip placement="top" title={lang.save}>
                        <FontAwesome type="save"/>
                    </Tooltip>
                </li>
                <li>
                    <div className="v-component-level-menu">
                        <Menu mode="horizontal" className='v-navMenu-li-border' selectedKeys={[]}
                              onSelect={this.handleMoveComponentLevel.bind(this)}>
                            <SubMenu title={<FontAwesome type="files-o"/>}>
                                <Menu.Item key="asc">
                                    {lang.moveUpOneLevel}
                                </Menu.Item>
                                <Menu.Item key="desc">
                                    {lang.moveDownOneLevel}
                                </Menu.Item>
                            </SubMenu>
                        </Menu>
                    </div>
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

    handleMoveComponentLevel(item){
        const {key} = item;
        if(key == 'asc'){
            this.handleAscComponent();
        }else if(key == 'desc'){
            this.handleDescComponent();
        }
    }

    handleDescComponent(){
        const {pageComponents,selectedComponentKey,onSort} = this.props;
        if(pageComponents && pageComponents.length){
            const newComponents = [].concat(pageComponents);
            newComponents.forEach((component,index) => {
                const {id} = component;
                if(selectedComponentKey == "_"+id){
                    if(index == 0){
                        return;
                    }
                    const ascIndex = index - 1;
                    const lastComponent = newComponents[ascIndex];
                    newComponents[ascIndex] = component;
                    newComponents[index] = lastComponent;
                    onSort && onSort(newComponents);
                }
            });
        }
    }

    handleAscComponent(){
        const {pageComponents,selectedComponentKey,onSort} = this.props;
        if(pageComponents && pageComponents.length){
            let componentsLength = pageComponents.length;
            const newComponents = [].concat(pageComponents);
            let desIndex = null;
            let currentIndex = null;
            newComponents.forEach((component,index) => {
                const {id} = component;
                if(selectedComponentKey == "_"+id){
                    if(index == componentsLength - 1){
                        return;
                    }
                    desIndex = index + 1;
                    currentIndex = index;
                }
            });
            if(desIndex != null && currentIndex != null){
                const currentComponent = newComponents[currentIndex];
                newComponents[currentIndex] = newComponents[desIndex];
                newComponents[desIndex] = currentComponent;
                onSort && onSort(newComponents);
            }
        }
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
            pages && pages.forEach(page => {
                const components = page.components;
                const pageAttributes = page.attributes;
                const componentList = [];
                const pageAttributeList = [];
                components && components.forEach(component => {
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
            pages.forEach(item => {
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
        const {reportTpl,pageIndex,pageComponents} = this.props;
        const {pages} = reportTpl || {};
        if(pages && pageIndex != null){
            let upIndex = 0;
            if(pageIndex){
                upIndex = pageIndex - 1;
            }
            const total = pages.length;
            const pageArray = [].concat(pages);
            pageArray[pageIndex].components = pageComponents;
            if(upIndex >= 0){
                const report = Object.assign({},reportTpl,{pages: pageArray});
                this.handleChangeReport(report,upIndex,{total:total || 1,pageNum:upIndex+1});
            }
        }
    }

    handleDownReportPage(){
        const {reportTpl,pageIndex,pageComponents} = this.props;
        const {pages} = reportTpl || {};
        if(pages && pageIndex != null){
            const pageArray = [].concat(pages);
            let nextIndex = pageIndex + 1;
            let total = pages.length;
            pageArray[pageIndex].components = pageComponents;
            if(total >= nextIndex + 1){
                const report = Object.assign({},reportTpl,{pages: pageArray});
                this.handleChangeReport(report,nextIndex,{total:total || 1,pageNum:nextIndex+1});
            }
        }
    }

    handleJumpToPage(value){
        const {reportTpl,pageComponents,pageIndex} = this.props;
        const {pages} = reportTpl || {};
        if(pages && value){
            const pagesArray = [].concat(pages);
            let total = pages.length;
            pagesArray[pageIndex].components = pageComponents;
            const report = Object.assign({},reportTpl,{pages: pagesArray});
            this.handleChangeReport(report,value - 1 ,{total:total || 1,pageNum:value});
        }
    }

    handleAddReportPage(){
        const {reportTpl,pageComponents,pageIndex} = this.props;
        const {pages} = reportTpl || {};
        let pagesArray = [];
        let total = 1;
        if(pages){
            total = pages.length || 1;
            pagesArray = [].concat(pages);
            if(pagesArray[pageIndex]){
                pagesArray[pageIndex].components = pageComponents;
            }
        }
        let id = uuid.v1();
        const newPage = {
            id: id,
            attributes: {},
            components: {}
        };
        pagesArray[total] = newPage;
        total = pagesArray.length || 1;
        const report = Object.assign({},reportTpl,{pages: pagesArray});
        this.handleChangeReport(report,total-1,{total:total,pageNum:total});
    }

    handleDeleteReportPage(){
        const {lang,reportTpl,pageIndex} = this.props;
        const {pages} = reportTpl || {};
        confirm({
            title: lang.sureDeleteReportPage,
            onOk: () => {
                if(pages && pageIndex != null){
                    const pageArray = [];
                    let currentIndex = pageIndex;
                    pages.forEach((page,index) => {
                        if(index != pageIndex){
                            pageArray.push(page);
                        }
                    });
                    const total = pageArray.length;
                    if(total){
                        if(pageIndex >= total){
                            currentIndex = total - 1;
                        }
                        const report = Object.assign({},reportTpl,{pages: pageArray});
                        this.handleChangeReport(report,pageIndex,{total:total || 1,pageNum:currentIndex + 1});
                    }
                }
            },
            onCancel() {},
        });
    }

    handleChangeReport(report,pageIndex,info){
        const {onPage} = this.props;
        onPage && onPage(report,pageIndex,info);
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