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
        const {lang,reportTpl,pageIndex,state,parts,appState,pageType} = this.props;
        const {partId} = this.props.params;
        const {reportName} = this.state;
        const {pages,mastPages} = reportTpl || {};
        let pageCount = 1;
        let pageNum = 1;
        if(pageType != 'mastPage' && pages && pageIndex != null) {
            pageCount = pages.length || 1;
            pages.forEach((page,index) => {
                if(pageIndex == index){
                    pageNum = index + 1;
                }
            });
        }
        if(pageType == 'mastPage' && mastPages && pageIndex != null) {
            pageCount = mastPages.length || 1;
            mastPages.forEach((page,index) => {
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
            const {pages,attributes,dataSources,mastPages} = reportTpl;
            const attributeList = [];
            const dataSourceList = [];
            const pageList = [];
            const mastPageList = [];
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
            mastPages && mastPages.forEach(mastPage => {
                const mastPageComponents = mastPage.components;
                const mastPageAttributes = mastPage.attributes;
                const componentList = [];
                const pageAttributeList = [];
                mastPageComponents && mastPageComponents.forEach(component => {
                    const componentAttributes = component.attributes;
                    const componentAttributeList = [];
                    componentAttributes && Object.keys(componentAttributes).forEach(cPageAttrKey => {
                        componentAttributeList.push(componentAttributes[cPageAttrKey]);
                    });
                    component.attributes = componentAttributeList;
                    componentList.push(component);
                });
                mastPageAttributes && Object.keys(mastPageAttributes).forEach(pageAttrKey => {
                    pageAttributeList.push(mastPageAttributes[pageAttrKey]);
                });
                mastPage.components = componentList;
                mastPage.attributes = pageAttributeList;
                mastPageList.push(mastPage);
            });
            report = {pages: pageList,attributes: attributeList,dataSources: dataSourceList,mastPages: mastPageList};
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
        const {attributes,pages,mastPages} = reportTpl || {};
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
        if(mastPages){
            mastPages.forEach(mastPage => {
                let mastPageAttributes = mastPage.attributes;
                mastPageAttributes && Object.keys(mastPageAttributes).forEach(pageAttrKey => {
                    const pageAttr = mastPageAttributes[pageAttrKey];
                    if(pageAttr.valueSource == 'queryString'){
                        urlParams[pageAttr.sourceFieldName] = pageAttr.value;
                    }
                });
            });
        }

        return objectUtility.serializeToFormUrlencoded(urlParams);
    }

    handleUpReportPage(){
        const {reportTpl,pageIndex,pageComponents,pageType} = this.props;
        const tpl = reportTpl ? Object.assign({},reportTpl) : {};
        const {pages,mastPages} = tpl;
        if(pageIndex != null){
            let upIndex = 0;
            if(pageIndex){
                upIndex = pageIndex - 1;
            }
            let total = 1;
            if(pageType == 'mastPage'){
                total = mastPages && mastPages.length;
                mastPages[pageIndex].components = pageComponents;
                tpl.mastPages = mastPages;
            }else{
                total = pages && pages.length;
                pages[pageIndex].components = pageComponents;
                tpl.pages = pages;
            }
            if(upIndex >= 0){
                this.handleChangeReport(tpl,upIndex,{total:total || 1,pageNum:upIndex+1});
            }
        }
    }

    handleDownReportPage(){
        const {reportTpl,pageIndex,pageComponents,pageType} = this.props;
        const tpl = reportTpl ? Object.assign({},reportTpl) : {};
        const {pages,mastPages} = tpl;
        if(pageIndex != null){
            let nextIndex = pageIndex + 1;
            let total = 1;
            if(pageType == 'mastPage'){
                total = mastPages && mastPages.length;
                mastPages[pageIndex].components = pageComponents;
                tpl.mastPages = mastPages;
            }else{
                total = pages && pages.length;
                pages[pageIndex].components = pageComponents;
                tpl.pages = pages;
            }
            if(total >= nextIndex + 1){
                this.handleChangeReport(tpl,nextIndex,{total:total || 1,pageNum:nextIndex+1});
            }
        }
    }

    handleJumpToPage(value){
        const {reportTpl,pageComponents,pageIndex,pageType} = this.props;
        const tpl = reportTpl ? Object.assign({},reportTpl) : {};
        const {pages,mastPages} = tpl;
        if(pages && value){
            let total = 1;
            if(pageType == 'mastPage'){
                total = mastPages && mastPages.length;
                mastPages[pageIndex].components = pageComponents;
                tpl.mastPages = mastPages;
            }else{
                total = pages && pages.length;
                pages[pageIndex].components = pageComponents;
                tpl.pages = pages;
            }
            this.handleChangeReport(tpl,value - 1 ,{total:total || 1,pageNum:value});
        }
    }

    handleAddReportPage(){
        const {reportTpl,pageComponents,pageIndex,pageType} = this.props;
        const tpl = reportTpl ? Object.assign({},reportTpl) : {};
        const {pages,mastPages} = tpl;
        let id = uuid.v1();
        let total = 1;
        if(pageType == 'mastPage'){
            const mastPagesTotal = mastPages && mastPages.length;
            mastPages[pageIndex].components = pageComponents;
            mastPages[mastPagesTotal] = {
                id: id,
                attributes: {},
                components: []
            };
            total = mastPages && mastPages.length;
            tpl.mastPages = mastPages;
        }else{
            const pagesTotal = pages && pages.length;
            pages[pageIndex].components = pageComponents;
            pages[pagesTotal] = {
                id: id,
                attributes: {},
                components: []
            };
            total = pages && pages.length;
            tpl.pages = pages;
        }
        this.handleChangeReport(tpl,total-1,{total:total,pageNum:total});
    }

    handleDeleteReportPage(){
        const {lang,reportTpl,pageIndex,pageType} = this.props;
        const tpl = reportTpl ? Object.assign({},reportTpl) : {};
        const {pages,mastPages} = tpl;
        confirm({
            title: lang.sureDeleteReportPage,
            onOk: () => {
                let total = 1;
                let nextIndex = pageIndex;
                if(pageIndex != null){
                    if(pageType == 'mastPage'){
                        mastPages.splice(pageIndex,1);
                        total = mastPages.length;
                        tpl.mastPages = mastPages;
                    }else{
                        pages.splice(pageIndex,1);
                        total = pages.length;
                        tpl.pages = pages;
                    }
                    if(total){
                        if(pageIndex >= total){
                            nextIndex = total - 1;
                        }
                        this.handleChangeReport(tpl,pageIndex,{total:total || 1,pageNum:nextIndex + 1});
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