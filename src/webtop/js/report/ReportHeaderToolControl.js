/**
 * Created by benyue.liu on 2017/4/21.
 */
import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Input, InputNumber, Modal, Tooltip, Menu, message } from 'antd';
const SubMenu = Menu.SubMenu;
const confirm = Modal.confirm;
import uuid from 'node-uuid';
import FontAwesome from '../components/FontAwesome';
import SelectOtherReportPageModal from './SelectOtherReportPageModal';
import { getMastPageInitConfig } from './mastPageFormInitConfig';
import { getPageInitConfig } from './pageFormInitConfig';

class ReportHeaderToolControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportName: props.name || '',
            selectReportPageModalVisible: false,
        };
    }

    render() {
        const { lang, reportTpl, pageIndex, state, parts, plants, appState, pageType, pageComponents } = this.props;
        const { partId } = this.props.params;
        const { reportName, selectReportPageModalVisible } = this.state;
        const { pages, mastPages } = reportTpl || {};
        let pageCount = 1;
        let pageNum = 1;
        if (pageType != 'mastPage' && pages && pageIndex != null) {
            pageCount = pages.length || 1;
            pages.forEach((page, index) => {
                if (pageIndex == index) {
                    pageNum = index + 1;
                }
            });
        }
        if (pageType == 'mastPage' && mastPages && pageIndex != null) {
            pageCount = mastPages.length || 1;
            mastPages.forEach((page, index) => {
                if (pageIndex == index) {
                    pageNum = index + 1;
                }
            });
        }
        const part = partId && parts.getById(partId);
        const hasTemplateManagementPermission = part && webtopUtility.hasPermissionOfTemplateManagement(appState, plants, part);
        if (state == 'view') {
            return (
                <ul className="v-report-header-content">
                    <li className="v-header-tool-li">
                        <label>{reportName}</label>
                    </li>
                    <li>
                        <div className="v-tool-hr">
                            <div className="v-tool-hr-content"></div>
                        </div>
                    </li>
                    <li className={pageNum == 1 ? 'v-header-tool-li v-handle-not-allowed' : 'v-header-tool-li'} onClick={this.handleUpReportPage.bind(this)}>
                        <Tooltip placement="top" title={pageNum == 1 ? lang.theFirstPage : lang.nextPage}>
                            <span>
                                <FontAwesome type="arrow-up" />
                            </span>
                        </Tooltip>
                    </li>
                    <li
                        className={pageNum == pageCount ? 'v-header-tool-li v-handle-not-allowed' : 'v-header-tool-li'}
                        onClick={this.handleDownReportPage.bind(this)}
                    >
                        <Tooltip placement="top" title={pageNum == pageCount ? lang.theLastPage : lang.nextPage}>
                            <span>
                                <FontAwesome type="arrow-down" />
                            </span>
                        </Tooltip>
                    </li>
                    <li className="v-header-tool-li">
                        <InputNumber min={1} max={pageCount} value={pageNum} onChange={this.handleJumpToPage.bind(this)} />
                        {`/${pageCount}`}
                    </li>
                    <li>
                        <div className="v-tool-hr">
                            <div className="v-tool-hr-content"></div>
                        </div>
                    </li>
                    {hasTemplateManagementPermission ? (
                        <li className="v-header-tool-li" onClick={this.handleEditReport.bind(this)}>
                            <Tooltip placement="top" title={lang.edit}>
                                <span>
                                    <FontAwesome type="edit" />
                                </span>
                            </Tooltip>
                        </li>
                    ) : (
                        ''
                    )}
                    <li className="v-header-tool-li" onClick={this.handleExportReport.bind(this)}>
                        <Tooltip placement="top" title={lang.exportPDF}>
                            <span>
                                <FontAwesome type="share-square-o" />
                            </span>
                        </Tooltip>
                    </li>
                    <li className="v-header-tool-li" onClick={this.handleViewReport.bind(this)}>
                        <Tooltip placement="top" title={lang.view}>
                            <span>
                                <FontAwesome type="eye" />
                            </span>
                        </Tooltip>
                    </li>
                </ul>
            );
        }
        return (
            <ul className="v-report-header-content">
                <li className="v-header-tool-li">
                    <label>{lang.name}：</label>
                    <Input value={reportName} style={{ textAlign: 'left', width: 200 }} onChange={this.handleSettingReportName.bind(this)} />
                </li>
                <li className="v-header-tool-li" onClick={this.handleSaveReport.bind(this)}>
                    <Tooltip placement="top" title={lang.save}>
                        <span>
                            <FontAwesome type="save" />
                        </span>
                    </Tooltip>
                </li>
                <li>
                    <div className="v-tool-hr">
                        <div className="v-tool-hr-content"></div>
                    </div>
                </li>
                <li className={pageNum == 1 ? 'v-header-tool-li v-handle-not-allowed' : 'v-header-tool-li'} onClick={this.handleUpReportPage.bind(this)}>
                    <Tooltip placement="top" title={pageNum == 1 ? lang.theFirstPage : lang.previousPage}>
                        <span>
                            <FontAwesome type="arrow-up" />
                        </span>
                    </Tooltip>
                </li>
                <li
                    className={pageNum == pageCount ? 'v-header-tool-li v-handle-not-allowed' : 'v-header-tool-li'}
                    onClick={this.handleDownReportPage.bind(this)}
                >
                    <Tooltip placement="top" title={pageNum == pageCount ? lang.theLastPage : lang.nextPage}>
                        <span>
                            <FontAwesome type="arrow-down" />
                        </span>
                    </Tooltip>
                </li>
                <li className="v-header-tool-li">
                    <InputNumber min={1} max={pageCount} value={pageNum} onChange={this.handleJumpToPage.bind(this)} />
                    {`/${pageCount}`}
                </li>
                <li>
                    <div className="v-tool-hr">
                        <div className="v-tool-hr-content"></div>
                    </div>
                </li>
                <li className="v-header-tool-li" onClick={this.handleAddReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.addReportPage}>
                        <span>
                            <FontAwesome type="plus" />
                        </span>
                    </Tooltip>
                </li>
                <li className="v-header-tool-li" onClick={this.handleCopyCurrentReportPage.bind(this)}>
                    <Tooltip placement="top" title={lang.copyReportPage}>
                        <span>
                            <FontAwesome type="files-o" />
                        </span>
                    </Tooltip>
                </li>
                <li className="v-header-tool-li" onClick={this.handleImportReportPages.bind(this)}>
                    <Tooltip placement="top" title={lang.importReportPage}>
                        <span>
                            <FontAwesome type="paste" />
                        </span>
                    </Tooltip>
                    <SelectOtherReportPageModal
                        pageNum={pageNum}
                        visible={selectReportPageModalVisible}
                        pageType={pageType}
                        onCancel={this.handleCancelSelectReportPageModal.bind(this)}
                        onConfirm={this.handleSelectReportPage.bind(this)}
                    />
                </li>
                <li className={pageCount == 1 ? 'v-header-tool-li v-handle-not-allowed' : 'v-header-tool-li'} onClick={this.handleDeleteReportPage.bind(this)}>
                    <Tooltip placement="top" title={pageCount == 1 ? lang.lastPage : lang.deleteReportPage}>
                        <span>
                            <FontAwesome type="trash-o" />
                        </span>
                    </Tooltip>
                </li>
                <li>
                    <div className="v-tool-hr">
                        <div className="v-tool-hr-content"></div>
                    </div>
                </li>
                <li className="v-header-tool-li">
                    <div className="v-component-level-menu">
                        <Menu mode="horizontal" className="v-navMenu-li-border" selectedKeys={[]} onSelect={this.handleMoveComponentLevel.bind(this)}>
                            <SubMenu title={<FontAwesome type="clone" />}>
                                <Menu.Item key="asc">{lang.moveUpOneLevel}</Menu.Item>
                                <Menu.Item key="desc">{lang.moveDownOneLevel}</Menu.Item>
                                <Menu.Item key="top">{lang.toTop}</Menu.Item>
                                <Menu.Item key="bottom">{lang.toBottom}</Menu.Item>
                            </SubMenu>
                        </Menu>
                    </div>
                </li>
            </ul>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps) {
        if (this.props.name != nextProps.name) {
            this.setState({
                reportName: this.props.name,
            });
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleImportReportPages() {
        this.setState({
            selectReportPageModalVisible: true,
        });
    }

    handleSelectReportPage(addPages, addMastPages, pageNum) {
        this.setState(
            {
                selectReportPageModalVisible: false,
            },
            () => {
                const { reportTpl, pageType, lang, pageIndex } = this.props;
                const tpl = reportTpl ? objectUtility.deepCloneObject(reportTpl) : {};
                const { pages, mastPages } = tpl;
                let id = uuid.v1();
                let total = 1;
                if (addMastPages && addMastPages.length) {
                    const currentMastPages = [].concat(mastPages, addMastPages);
                    total = currentMastPages && currentMastPages.length;
                    tpl.mastPages = currentMastPages;
                }
                if (addPages && addPages.length) {
                    console.log('pages', pages, addPages);
                    const currentPages = [].concat(pages, addPages);
                    total = currentPages && currentPages.length;
                    if (pageNum) {
                        pages.splice(pageNum, 0, ...addPages);
                        tpl.pages = pages;
                    } else {
                        tpl.pages = currentPages;
                    }
                }
                this.handleChangeReport(tpl, pageIndex + 1, { total: total, pageNum: pageIndex + 2 });
            },
        );
    }

    handleCancelSelectReportPageModal() {
        this.setState({
            selectReportPageModalVisible: false,
        });
    }

    handleMoveComponentLevel(item) {
        const { key } = item;
        if (key == 'asc') {
            this.handleAscComponent();
        } else if (key == 'desc') {
            this.handleDescComponent();
        } else if (key == 'top') {
            this.handleComponentToTop();
        } else if (key == 'bottom') {
            this.handleComponentToBottom();
        }
    }

    handleComponentToTop() {
        const { pageComponents, selectedComponentKey, onSort } = this.props;
        if (pageComponents && pageComponents.length) {
            let componentsLength = pageComponents.length;
            const newComponents = [].concat(pageComponents);
            let topIndex = componentsLength - 1;
            let currentIndex = null;
            newComponents.forEach((component, index) => {
                const { id } = component;
                if (selectedComponentKey == '_' + id) {
                    currentIndex = index;
                }
            });
            if (topIndex != null && currentIndex != null && currentIndex != topIndex) {
                const currentComponent = newComponents[currentIndex];
                newComponents.splice(currentIndex, 1);
                newComponents.push(currentComponent);
                onSort && onSort(newComponents, topIndex);
            }
        }
    }

    handleComponentToBottom() {
        const { pageComponents, selectedComponentKey, onSort } = this.props;
        if (pageComponents && pageComponents.length) {
            const newComponents = [].concat(pageComponents);
            let bottomIndex = 0;
            let currentIndex = null;
            newComponents.forEach((component, index) => {
                const { id } = component;
                if (selectedComponentKey == '_' + id) {
                    currentIndex = index;
                }
            });
            if (bottomIndex != null && currentIndex != null && currentIndex != bottomIndex) {
                const currentComponent = newComponents[currentIndex];
                newComponents.splice(currentIndex, 1);
                newComponents.unshift(currentComponent);
                onSort && onSort(newComponents, bottomIndex);
            }
        }
    }

    handleDescComponent() {
        const { pageComponents, selectedComponentKey, onSort } = this.props;
        if (pageComponents && pageComponents.length) {
            const newComponents = [].concat(pageComponents);
            newComponents.forEach((component, index) => {
                const { id } = component;
                if (selectedComponentKey == '_' + id) {
                    if (index == 0) {
                        return;
                    }
                    const ascIndex = index - 1;
                    const lastComponent = newComponents[ascIndex];
                    newComponents[ascIndex] = component;
                    newComponents[index] = lastComponent;
                    onSort && onSort(newComponents, ascIndex);
                }
            });
        }
    }

    handleAscComponent() {
        const { pageComponents, selectedComponentKey, onSort } = this.props;
        if (pageComponents && pageComponents.length) {
            let componentsLength = pageComponents.length;
            const newComponents = [].concat(pageComponents);
            let desIndex = null;
            let currentIndex = null;
            newComponents.forEach((component, index) => {
                const { id } = component;
                if (selectedComponentKey == '_' + id) {
                    if (index == componentsLength - 1) {
                        return;
                    }
                    desIndex = index + 1;
                    currentIndex = index;
                }
            });
            if (desIndex != null && currentIndex != null) {
                const currentComponent = newComponents[currentIndex];
                newComponents[currentIndex] = newComponents[desIndex];
                newComponents[desIndex] = currentComponent;
                onSort && onSort(newComponents, desIndex);
            }
        }
    }

    handleSettingReportName(e) {
        this.setState({
            reportName: e.target.value,
        });
    }

    handleSaveReport() {
        const { reportTpl, onSave } = this.props;
        const { partId } = this.props.params;
        const { lang } = this.props;
        const { reportName } = this.state;
        if (!reportName) {
            message.error(lang.nameNotNull);
            return false;
        }
        const detail = this.parseReportTpl(reportTpl);
        const options = {
            category: 'PartReport',
            detail: detail,
            name: reportName,
            targetId: partId,
            targetType: 'part',
        };
        onSave && onSave(options);
    }

    parseReportTpl(reportTpl = {}) {
        const tpl = objectUtility.deepCloneObject(reportTpl);
        let report = {};
        if (tpl) {
            const { pages, attributes, dataSources, mastPages } = tpl;
            const attributeList = [];
            const dataSourceList = [];
            const pageList = [];
            const mastPageList = [];
            attributes &&
                Object.keys(attributes).forEach((attrKey) => {
                    attributeList.push(attributes[attrKey]);
                });
            dataSources &&
                Object.keys(dataSources).forEach((dataKey) => {
                    const dataSource = Object.assign({}, dataSources[dataKey]);
                    const dataAttributes = dataSource.attributes;
                    const dataAttributeList = [];
                    dataAttributes &&
                        Object.keys(dataAttributes).forEach((dataAttrKey) => {
                            dataAttributeList.push(dataAttributes[dataAttrKey]);
                        });
                    dataSource.attributes = dataAttributeList;
                    dataSourceList.push(dataSource);
                });
            pages &&
                pages.forEach((page) => {
                    page = Object.assign({}, page);
                    const components = page.components;
                    const pageAttributes = page.attributes;
                    const componentList = [];
                    const pageAttributeList = [];
                    components &&
                        components.forEach((component) => {
                            component = Object.assign({}, component);
                            const componentAttributes = component.attributes;
                            const componentAttributeList = [];
                            componentAttributes &&
                                Object.keys(componentAttributes).forEach((cPageAttrKey) => {
                                    const componentAttribute = componentAttributes[cPageAttrKey];
                                    if (!componentAttribute.name) {
                                        componentAttribute.name = cPageAttrKey;
                                    }
                                    componentAttributeList.push(componentAttributes[cPageAttrKey]);
                                });
                            component.attributes = componentAttributeList;
                            componentList.push(component);
                        });
                    pageAttributes &&
                        Object.keys(pageAttributes).forEach((pageAttrKey) => {
                            pageAttributeList.push(pageAttributes[pageAttrKey]);
                        });
                    page.components = componentList;
                    page.attributes = pageAttributeList;
                    pageList.push(page);
                });
            mastPages &&
                mastPages.forEach((mastPage) => {
                    mastPage = Object.assign({}, mastPage);
                    const mastPageComponents = mastPage.components;
                    const mastPageAttributes = mastPage.attributes;
                    const componentList = [];
                    const pageAttributeList = [];
                    mastPageComponents &&
                        mastPageComponents.forEach((component) => {
                            component = Object.assign({}, component);
                            const componentAttributes = component.attributes;
                            const componentAttributeList = [];
                            componentAttributes &&
                                Object.keys(componentAttributes).forEach((cPageAttrKey) => {
                                    componentAttributeList.push(componentAttributes[cPageAttrKey]);
                                });
                            component.attributes = componentAttributeList;
                            componentList.push(component);
                        });
                    mastPageAttributes &&
                        Object.keys(mastPageAttributes).forEach((pageAttrKey) => {
                            pageAttributeList.push(mastPageAttributes[pageAttrKey]);
                        });
                    mastPage.components = componentList;
                    mastPage.attributes = pageAttributeList;
                    mastPageList.push(mastPage);
                });
            report = { pages: pageList, attributes: attributeList, dataSources: dataSourceList, mastPages: mastPageList };
        }
        return report;
    }

    handleEditReport() {
        const { router, params } = this.props;
        const { reportId, partId } = params || {};
        if (reportId && reportId != 'new') {
            let editReportUrl = `/widgets/reports/${reportId}/edit`;
            router && router.push(editReportUrl);
        }
    }

    handleViewReport() {
        const { router, params } = this.props;
        if (params && params.reportId) {
            const href = this.parseExportReportUrlParams();
            let exportUrl = `/widgets/reports/${params.reportId}/view`;
            if (href) {
                exportUrl = exportUrl + '?' + href;
            }
            router && router.push(exportUrl);
            return false;
        }
    }

    handleExportReport() {
        const { params, state, lastArchiveId, lang } = this.props;
        if (state == 'view') {
            if (!lastArchiveId) {
                Modal.info({
                    title: lang.noReportArchiveed,
                    onOk() {},
                });
                return;
            }

            const { reportName } = this.state;
            const { reportId } = params;
            const queryString = this.parseExportReportUrlParams();
            const protocol = location.protocol;
            const host = location.host;
            // let reportUrl = `/app/#/exportReports/reportTemplate/${reportId}`;
            let reportUrl = `/app/#/exportReports/reportArchive/${lastArchiveId}`;
            if (queryString) {
                reportUrl = `${reportUrl}?${queryString}`;
            }
            if (host) {
                reportUrl = `${host}` + reportUrl;
                if (protocol) {
                    reportUrl = `${protocol}//` + reportUrl;
                }
            }
            // let exportPdfUrl = `/export/pdf?category=Report&totalPageCount=${this.getTotalPageCount()}&url=${encodeURIComponent(reportUrl)}&fileName=${encodeURIComponent(reportName)}`;
            let exportPdfUrl = `/export/pdf?name=ReportArchive&ReportArchiveId=${lastArchiveId}&totalPageCount=${this.getTotalPageCount()}&url=${encodeURIComponent(
                reportUrl,
            )}&fileName=${encodeURIComponent(reportName)}`;
            if (host) {
                exportPdfUrl = `${host}` + exportPdfUrl;
                if (protocol) {
                    exportPdfUrl = `${protocol}//` + exportPdfUrl;
                }
            }
            console.log(exportPdfUrl);
            location.href = exportPdfUrl;
        }
    }

    getTotalPageCount() {
        const { reportTpl } = this.props;
        if (!reportTpl) {
            return 0;
        }

        const { pages } = reportTpl;
        if (!pages) {
            return 0;
        }
        return pages.length;
    }

    parseExportReportUrlParams() {
        const { reportTpl } = this.props;
        const { attributes, pages, mastPages } = reportTpl || {};
        const urlParams = {};
        attributes &&
            Object.keys(attributes).forEach((key) => {
                const reportAttr = attributes[key];
                if (reportAttr.valueSource == 'queryString') {
                    urlParams[reportAttr.sourceFieldName] = reportAttr.value;
                }
            });
        if (pages) {
            pages.forEach((item) => {
                let pageAttributes = item.attributes;
                pageAttributes &&
                    Object.keys(pageAttributes).forEach((pageAttrKey) => {
                        const pageAttr = pageAttributes[pageAttrKey];
                        if (pageAttr.valueSource == 'queryString') {
                            urlParams[pageAttr.sourceFieldName] = pageAttr.value;
                        }
                    });
            });
        }
        if (mastPages) {
            mastPages.forEach((mastPage) => {
                let mastPageAttributes = mastPage.attributes;
                mastPageAttributes &&
                    Object.keys(mastPageAttributes).forEach((pageAttrKey) => {
                        const pageAttr = mastPageAttributes[pageAttrKey];
                        if (pageAttr.valueSource == 'queryString') {
                            urlParams[pageAttr.sourceFieldName] = pageAttr.value;
                        }
                    });
            });
        }

        return objectUtility.serializeToFormUrlencoded(urlParams);
    }

    handleUpReportPage() {
        const { reportTpl, pageIndex, pageType } = this.props;
        const tpl = reportTpl ? Object.assign({}, reportTpl) : {};
        const { pages, mastPages } = tpl;
        if (pageIndex != null) {
            let upIndex = 0;
            if (pageIndex) {
                upIndex = pageIndex - 1;
            }
            let total = 1;
            if (pageType == 'mastPage') {
                total = mastPages && mastPages.length;
            } else {
                total = pages && pages.length;
            }
            if (upIndex >= 0) {
                this.handleChangeReport(tpl, upIndex, { total: total || 1, pageNum: upIndex + 1 });
            }
        }
    }

    handleDownReportPage() {
        const { reportTpl, pageIndex, pageType } = this.props;
        const tpl = reportTpl ? Object.assign({}, reportTpl) : {};
        const { pages, mastPages } = tpl;
        if (pageIndex != null) {
            let nextIndex = pageIndex + 1;
            let total = 1;
            if (pageType == 'mastPage') {
                total = mastPages && mastPages.length;
            } else {
                total = pages && pages.length;
            }
            if (total >= nextIndex + 1) {
                this.handleChangeReport(tpl, nextIndex, { total: total || 1, pageNum: nextIndex + 1 });
            }
        }
    }

    handleJumpToPage(value) {
        const { reportTpl, pageType } = this.props;
        const tpl = reportTpl ? Object.assign({}, reportTpl) : {};
        const { pages, mastPages } = tpl;
        if (pages && value) {
            let total = 1;
            if (pageType == 'mastPage') {
                total = mastPages && mastPages.length;
            } else {
                total = pages && pages.length;
            }
            this.handleChangeReport(tpl, value - 1, { total: total || 1, pageNum: value });
        }
    }

    handleAddReportPage() {
        const { reportTpl, pageType, lang } = this.props;
        const tpl = reportTpl ? objectUtility.deepCloneObject(reportTpl) : {};
        const { pages, mastPages } = tpl;
        let id = uuid.v1();
        let total = 1;
        if (pageType == 'mastPage') {
            const mastPageConfig = getMastPageInitConfig(lang);
            const mastPagesTotal = mastPages && mastPages.length;
            const mastPageAttributes = {};
            mastPageConfig.forEach((config) => {
                if (config.name == 'mastPageName' && !config.value) {
                    config.value = lang.defineMastPageName(mastPagesTotal + 1);
                }
                mastPageAttributes[config.name] = config;
            });
            mastPages[mastPagesTotal] = {
                id: id,
                attributes: mastPageAttributes,
                components: [],
            };
            total = mastPages && mastPages.length;
            tpl.mastPages = mastPages;
        } else {
            const pageConfig = getPageInitConfig(lang);
            const pagesTotal = pages && pages.length;
            const pageAttributes = {};
            pageConfig.forEach((pageConfig) => {
                if (pageConfig.name == 'pageName' && !pageConfig.value) {
                    pageConfig.value = lang.definePageName(pagesTotal + 1);
                }
                pageAttributes[pageConfig.name] = pageConfig;
            });
            pages[pagesTotal] = {
                id: id,
                attributes: pageAttributes,
                components: [],
            };
            total = pages && pages.length;
            tpl.pages = pages;
        }
        this.handleChangeReport(tpl, total - 1, { total: total, pageNum: total });
    }

    handleCopyCurrentReportPage() {
        const { reportTpl, pageType, lang, pageIndex } = this.props;
        const tpl = reportTpl ? objectUtility.deepCloneObject(reportTpl) : {};
        let { pages, mastPages } = tpl;
        let page = null;
        if (pageType == 'mastPage') {
            page = objectUtility.deepCloneObject(mastPages[pageIndex]);
        } else {
            page = objectUtility.deepCloneObject(pages[pageIndex]);
        }
        if (page) {
            const components = page.components || [];
            const attributes = page.attributes || {};
            components.forEach((item) => {
                item.id = uuid.v1();
            });
            if (pageType == 'mastPage') {
                attributes.mastPageName.value = `${lang.copy} ${attributes.mastPageName.value || lang.defineMastPageName(pageIndex + 1)}`;
            } else {
                attributes.pageName.value = `${lang.copy} ${attributes.pageName.value || lang.definePageName(pageIndex + 1)}`;
            }
            page.id = uuid.v1();
            page.components = components;
            page.attributes = attributes;
            let total = 1;
            let nextIndex = pageIndex + 1;
            if (pageType == 'mastPage') {
                mastPages.splice(nextIndex1, 0, page);
                total = tpl.mastPages.length;
            } else {
                pages.splice(nextIndex, 0, page);
                total = tpl.pages.length;
            }
            this.handleChangeReport(tpl, nextIndex, { total: total, pageNum: pageIndex + 2 });
        }
    }

    handleDeleteReportPage() {
        const { lang, reportTpl, pageIndex, pageType, onDeletePage } = this.props;
        const tpl = reportTpl ? objectUtility.deepCloneObject(reportTpl) : {};
        const { pages, mastPages } = tpl;
        confirm({
            title: lang.sureDeleteReportPage,
            onOk: () => {
                let total = 1;
                let nextIndex = pageIndex;
                if (pageIndex != null) {
                    if (pageType == 'mastPage') {
                        mastPages.splice(pageIndex, 1);
                        total = mastPages.length;
                        tpl.mastPages = mastPages;
                    } else {
                        pages.splice(pageIndex, 1);
                        total = pages.length;
                        tpl.pages = pages;
                    }
                    if (total > 0) {
                        if (pageIndex >= total) {
                            nextIndex = total - 1;
                        }
                        onDeletePage(tpl, nextIndex, pageIndex, { total: total || 1, pageNum: nextIndex + 1 });
                    }
                }
            },
            onCancel() {},
        });
    }

    handleChangeReport(report, pageIndex, info) {
        const { onPage } = this.props;
        onPage && onPage(report, pageIndex, info);
    }
}

export default reduxUtility.connectComponent({
    component: ReportHeaderToolControl,
    stateProps: ['lang', 'appState', 'parts', 'plants'],
    actionProps: [],
});
