/**
 * Created by benyue.liu on 2017/4/14.
 */
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import { getDimensionChartConfig } from './dataSourceConfig/DimensionChartDataSourdeConfig';
import { getFormConfig } from './reportFormConfigIndex';
import { getMastPageInitConfig } from './mastPageFormInitConfig';
import { getPageInitConfig } from './pageFormInitConfig';
import { getReportInitConfig } from './reportFormInitConfig';

import DataSourceCollectionControl from './DataSourceCollectionControl';
import FontAwesome from 'FontAwesome';
import MakeReportToolBox from './MakeReportToolBox';
import ReportHeaderToolControl from './ReportHeaderToolControl';
import ReportParamsSetBox from './ReportParamsSetBox';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import uuid from 'node-uuid';
import { Form, Modal, message } from 'antd';
const confirm = Modal.confirm;

import * as reportApi from '../apis/reportApi';

class MakeReportPage extends Component {
    constructor(props) {
        super(props);
        const { isTree } = apiUtility.getParams();
        this.state = {
            reportTpl: null,
            currentReportName: '',
            currentComponentKey: null,
            currentComponentIndex: null,
            currentComponentStyle: null,
            currentPageIndex: null,
            pageType: 'page',
            ReportParamsSetBox: Form.create()(ReportParamsSetBox),
            currentPageInfo: null,
            isMovingComponent: false,
            isZoomingComponent: false,
            rightClickSet: null,
            isUpdateFormParams: false,
            selectedComponents: null,
            updateCurrentPage: false,
            updateDataSources: false,
            selectBoxPosition: null,
            componentItemType: '',
            isHideSettingContainer: false,
        };
        this.reportDataSources = [];
        this.initComponentMoveXY = null;
        this.isComponentMove = false;
        this.currentComponentXY = null;
        this.dragOrDropInitXY = null;
        this.zoomComponentType = null;
        this.zoomComponentXY = null;
        this.boxCoordinate = null;
        this.partTreeShowState = isTree;
        this.canvasScroll = null;
        this.isSaveReportFinishedFlag = true;
        this.shifyKeyBoardState = null;
        this.keyBoardType = null;
        this.cacheReportTemplateVersions = [];
        this.cacheReportTemplateInitInfo = null;
        this.boxSelectInitPositio = null;
        this.IsPasteComponents = false;
        this.isComponentInputState = false;
        this.copyComponentsPageIndex = null;
        this._currentPage = null;
    }

    render() {
        const { lang, params } = this.props;
        const {
            ReportParamsSetBox,
            currentPageIndex,
            reportTpl,
            isUpdateFormParams,
            isMovingComponent,
            pageType,
            selectedComponents,
            componentItemType,
            rightClickSet,
            currentReportName,
            currentPageInfo,
            currentComponentKey,
            isZoomingComponent,
            selectBoxPosition,
            currentComponentIndex,
            isHideSettingContainer,
            updateCurrentPage,
            updateDataSources,
        } = this.state;
        const reportDataSources = this.reportDataSources;
        const { attributes, dataSources, pages, mastPages } = reportTpl || {};

        let dataSourceNameList = [];
        dataSources &&
            Object.keys(dataSources).forEach((key) => {
                const { name } = dataSources[key] || {};
                name && dataSourceNameList.push(name);
            });

        let pageAttributes = [];
        let pageComponents = [];
        let pageName = '';
        if (pageType != 'mastPage' && pages && currentPageIndex != null) {
            pageAttributes = pages[currentPageIndex] && pages[currentPageIndex].attributes;
            pageComponents = pages[currentPageIndex] && pages[currentPageIndex].components;
            if (pageAttributes && pageAttributes.pageName) {
                const defaultPageName = lang.definePageName(currentPageIndex + 1);
                pageName = pageAttributes.pageName.value || `< ${defaultPageName} >`;
            }
        } else if (pageType == 'mastPage' && mastPages && currentPageIndex != null) {
            pageAttributes = mastPages[currentPageIndex] && mastPages[currentPageIndex].attributes;
            pageComponents = mastPages[currentPageIndex] && mastPages[currentPageIndex].components;
            if (pageAttributes && pageAttributes.mastPageName) {
                const defaultMastPageName = lang.defineMastPageName(currentPageIndex + 1);
                pageName = pageAttributes.mastPageName.value || `< ${defaultMastPageName} >`;
            }
        }
        const { zoom } = objectUtility.integratedReportComponentData({ component: { attributes: attributes } });
        let canvasZoomValue = 100;
        if (zoom != null) {
            canvasZoomValue = objectUtility.toFixed(zoom, 1) * 100;
        }
        const { partId } = params || {};

        let selectBoxClassName = 'v-hide-container';
        if (selectBoxPosition) {
            selectBoxClassName = 'v-select-box';
        }

        const copyState = (selectedComponents || currentComponentIndex != null) && this.rightClickObj == 'component';
        const pasteState = this.copyComponentsPosition && this.copyComponents;

        let canvasToolsStyle = {
            display: 'none',
        };
        if (copyState || pasteState) {
            canvasToolsStyle = rightClickSet;
        }

        return (
            <div className="v-relative-container" id="make_report_in_part">
                <div className={isHideSettingContainer ? 'v-make-report-page v-hide-setting-container' : 'v-make-report-page'}>
                    <div className="v-make-report-tool">
                        <MakeReportToolBox
                            reportTpl={reportTpl}
                            selectedComponentKey={componentItemType}
                            pageIndex={currentPageIndex}
                            pageType={pageType}
                            partId={partId}
                            onSelectComponent={this.handleSelectAddComponent.bind(this)}
                            onDragComponent={this.handleDragAndCreateReportComponent.bind(this)}
                            onCreateMultiple={this.handleCreateMultipleReportComponents.bind(this)}
                            onOpenPage={this.handleOpenSelectedPage.bind(this)}
                            onSortPage={this.handleSortPages.bind(this)}
                            onViewPages={this.handleViewPages.bind(this)}
                            onOpenMastPage={this.handleSelectedMastPage.bind(this)}
                            onViewMastPages={this.handleViewMastPages.bind(this)}
                        />
                    </div>
                    <div className="v-report-header">
                        <ReportHeaderToolControl
                            reportTpl={reportTpl}
                            pageComponents={pageComponents}
                            pageIndex={currentPageIndex}
                            pageType={pageType}
                            params={params}
                            name={currentReportName}
                            selectedComponentKey={currentComponentKey}
                            onSave={this.handleSaveReportTemplate.bind(this)}
                            onSort={this.handleSortCurrentPageComponents.bind(this)}
                            onDeletePage={this.handleDeleteCurrentPage.bind(this)}
                            onPage={this.handleChangeCurrentReport.bind(this)}
                        />
                    </div>
                    <div
                        ref="make_report"
                        className="v-make-report-content"
                        tabIndex="0"
                        onScroll={this.handleListenCanvasContainerScroll.bind(this)}
                        onFocus={this.handleListenMakeReportFocus.bind(this)}
                        onBlur={this.handleListenMakeReportBlur.bind(this)}
                    >
                        <div className="v-report-canvas">
                            <div className="v-canvas-info-container">
                                <div className="v-canvas-page-title">{pageName}</div>
                                <div className="v-canvas-size">1188 * 840 {canvasZoomValue}%</div>
                            </div>
                            <div className="v-report-canvas-content">
                                <div
                                    ref="make_report_canvas"
                                    className="v-canvas-component-container"
                                    style={{ zoom: zoom || 1 }}
                                    onMouseDown={this.handleListenMouseDown.bind(this)}
                                    onContextMenu={this.handleListenCanvasContextMenu.bind(this)}
                                    onMouseMove={this.handleListenMouseMove.bind(this)}
                                    onMouseUp={this.handleListenMouseUp.bind(this)}
                                    onDragEnter={this.handleListenDragEnter.bind(this)}
                                    onDragLeave={this.handleListenDragLeave.bind(this)}
                                    onDragOver={this.handleListenDragOver.bind(this)}
                                    onDrop={this.handleDragEnd.bind(this)}
                                    onCopy={this.handleCopyCurrentComponent.bind(this)}
                                    onPaste={this.handleListenPaste.bind(this)}
                                >
                                    <ReportTemplateCanvasControl
                                        pageComponents={pageComponents}
                                        pageSetting={currentPageInfo}
                                        dataSource={reportDataSources}
                                        reportAttributes={attributes}
                                        pageAttributes={pageAttributes}
                                        selectedKey={currentComponentKey}
                                        isMoving={isMovingComponent}
                                        mastPages={mastPages}
                                        selectedComponents={selectedComponents}
                                        isZooming={isZoomingComponent}
                                        dataSourceNames={dataSourceNameList}
                                        isUpdate={updateCurrentPage}
                                        isUpdateDataSources={updateDataSources}
                                        onInputFocus={this.handleListenComponentInputFocus.bind(this)}
                                        onInputBlur={this.handleListenComponentInputBlur.bind(this)}
                                        onAttributeChange={this.handleListenComponentAttributeChange.bind(this)}
                                        onZoom={this.handleListenZoomComponent.bind(this)}
                                        onMove={this.handleListenMoveComponent.bind(this)}
                                        onComponentData={this.handleListenComponentDataRequest.bind(this)}
                                        onSelect={this.handleSelectComponent.bind(this)}
                                    >
                                        <ul className="v-report-canvas-content-tools" style={canvasToolsStyle}>
                                            {copyState && <li onMouseDown={this.handleCopyCurrentComponent.bind(this)}>{lang.copy}</li>}
                                            {pasteState && <li onMouseDown={this.handlePasteCurrentComponent.bind(this)}>{lang.paste}</li>}
                                            {copyState && <li onMouseDown={this.handleDeleteCurrentComponent.bind(this)}>{lang.delete}</li>}
                                        </ul>
                                        <div className={selectBoxClassName} style={selectBoxPosition}></div>
                                    </ReportTemplateCanvasControl>
                                </div>
                            </div>
                        </div>
                    </div>
                    {!isHideSettingContainer && (
                        <div className="v-make-report-set">
                            <ReportParamsSetBox
                                selectedKey={currentComponentKey}
                                dataSource={reportDataSources}
                                reportTpl={reportTpl}
                                pageIndex={currentPageIndex}
                                isUpdate={isUpdateFormParams}
                                params={params}
                                pageSetting={currentPageInfo}
                                pageType={pageType}
                                onChange={this.handleComponentFormParamsChange.bind(this)}
                                onTreeSelect={this.handleComponentTreeNodeSelect.bind(this)}
                                onDeleteDataSource={this.handleDeleteDataSource.bind(this)}
                                onDataChange={this.handleDataSourcesFormChange.bind(this)}
                            />
                        </div>
                    )}

                    <div className="v-hide-setting-btn" onClick={this.handleShowOrHideSetting.bind(this)}>
                        <FontAwesome type={isHideSettingContainer ? 'angle-double-left' : 'angle-double-right'} />
                    </div>
                </div>
                <div className="v-hide-container">
                    <DataSourceCollectionControl
                        dataSourceAttributes={dataSources}
                        reportAttributes={attributes}
                        onDataSourceChange={this.handleListenDataSourceChange.bind(this)}
                    />
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedReportFlag = true;
        const { repositories, listRepositories } = this.props;
        this.setInitCoordinateOfComponent();
        if (!repositories || !repositories.length) {
            listRepositories();
        }
        this.addResizeCanvasListener();
        this.initReportPage();
    }

    componentDidUpdate(nextProps, nextState) {
        const { isTree } = apiUtility.getParams();
        const { params } = this.props;
        const nextParams = nextProps.params;
        if (params.partId != nextParams.partId) {
            this.initReportPage();
            this.getReportListOfCurrentPart();
        }

        if (this.partTreeShowState != isTree) {
            this.partTreeShowState = isTree;
            this.setInitCoordinateOfComponent();
        }
    }

    componentWillUnmount() {
        this.isMountedReportFlag = false;
        this.removeResizeCanvasListener();
    }

    handleShowOrHideSetting(e) {
        e.preventDefault();
        e.stopPropagation();
        this.setState(
            {
                isHideSettingContainer: !this.state.isHideSettingContainer,
            },
            () => {
                this.setInitCoordinateOfComponent();
            },
        );
    }

    handleListenComponentInputFocus(e) {
        e.preventDefault();
        e.stopPropagation();
        this.isComponentInputState = true;
    }

    handleListenComponentInputBlur(e) {
        e.preventDefault();
        e.stopPropagation();
        this.isComponentInputState = false;
    }

    handleListenPaste(e) {
        if (!(e.clipboardData && e.clipboardData.items)) {
            this.handlePasteCurrentComponent(e);
            return;
        }

        if (this.IsPasteComponents) {
            this.handlePasteCurrentComponent(e);
            return;
        }

        const len = e.clipboardData.items.length;
        for (let i = 0; i < len; i++) {
            const item = e.clipboardData.items[i];
            if (item.kind === 'file') {
                const pasteFile = item.getAsFile();
                this.dragOrDropInitXY = { x: 0, y: 0 };
                this.addImageComponent(pasteFile);
            }
        }
    }

    handleListenCanvasContainerScroll(e) {
        this.canvasScroll = {
            scrollTop: e.target.scrollTop,
            scrollLeft: e.target.scrollLeft,
        };
        this.setInitCoordinateOfComponent();
        if (this.currentCoordinate) {
            if (!this.initCanvasScroll) {
                this.initCanvasScroll = {
                    scrollLeft: 0,
                    scrollTop: 0,
                };
            }
            const { scrollLeft = 0, scrollTop = 0 } = this.initCanvasScroll || {};
            this.currentCoordinate.scrollLeftDiff = e.target.scrollLeft - scrollLeft || 0;
            this.currentCoordinate.scrollTopDiff = e.target.scrollTop - scrollTop || 0;
            this.updateComponentsSizeOrCoordinate(e, this.currentCoordinate);
        }
    }

    setInitCoordinateOfComponent() {
        const { partId } = this.props.params;
        const { scrollTop = 0, scrollLeft = 0 } = this.canvasScroll || {};
        const $div = ReactDOM.findDOMNode(this.refs['make_report']);
        const $canvas = ReactDOM.findDOMNode(this.refs['make_report_canvas']);
        let { isTree } = apiUtility.getParams();
        let partWrapperOffsetTop = 0;
        let partWrapperOffsetLeft = 0;
        if (partId) {
            partWrapperOffsetTop = 90;
            if (isTree && isTree == 'true') {
                partWrapperOffsetLeft = 220;
            }
        }

        this.boxCoordinate = {
            top: $div.offsetTop + $canvas.offsetTop + partWrapperOffsetTop - scrollTop,
            left: $div.offsetLeft + $canvas.offsetLeft + partWrapperOffsetLeft - scrollLeft,
        };
    }

    handleListenComponentDataRequest(componentData) {
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(componentData, reportDataSources);
        this.setState({
            updateCurrentPage: !this.state.updateCurrentPage,
        });
    }

    getReportListOfCurrentPart() {
        const { listReportTemplatesRequest } = this.props;
        const { partId } = this.props.params;
        const options = {
            targetType: 'part',
            targetId: partId,
            category: 'PartReport',
        };
        listReportTemplatesRequest(options);
    }

    listenBackReportEdit() {
        const reportTemplateVersions = this.cacheReportTemplateVersions || [];
        if (reportTemplateVersions && reportTemplateVersions.length) {
            const lastState = reportTemplateVersions.shift();
            const tpl = lastState && lastState.reportTpl;
            this.cacheReportTemplateVersions = reportTemplateVersions;
            this.setState(lastState, () => {
                this.cacheTemplateInNew(tpl);
            });
        }
    }

    handleListenMakeReportFocus(ev) {
        ev = ev || window.event;
        ev.preventDefault();
        this.shifyKeyBoardState = null;
        this.ctrlKeyBoardState = null;
        this.listenKeyDownEvent = (e) => {
            const { currentComponentKey, currentComponentIndex, selectedComponents } = this.state;
            if (e.keyCode == 46 && (currentComponentIndex != null || selectedComponents)) {
                this.deleteSelectedComponent();
                return;
            }
            if (e.keyCode == 90 && this.ctrlKeyBoardState) {
                e.preventDefault();
                e.stopPropagation();
                this.listenBackReportEdit();
                return;
            }
            const isCancelPreventDefault = e.keyCode == 16 || e.keyCode == 37 || e.keyCode == 38 || e.keyCode == 39 || e.keyCode == 40;
            if (e.keyCode == 16) {
                this.keyBoardType = 16;
            }
            if (e.keyCode == 17) {
                this.ctrlKeyBoardState = 17;
            }
            if (e.keyCode == 16 && this.keyBoardType == 16 && this.shifyKeyBoardState == 16) {
                return;
            }
            if ((currentComponentKey || selectedComponents) && isCancelPreventDefault) {
                e = e || window.event;
                e.stopPropagation();
                e.preventDefault();
                switch (e.keyCode) {
                    case 16:
                        this.shifyKeyBoardState = 16;
                        break;
                    case 37:
                        const leftValue = this.shifyKeyBoardState == 16 ? -5 : -1;
                        this.listenKeyboardEvent(leftValue, 'hor');
                        break;
                    case 38:
                        const topValue = this.shifyKeyBoardState == 16 ? -5 : -1;
                        this.listenKeyboardEvent(topValue, 'ver');
                        break;
                    case 39:
                        const rightValue = this.shifyKeyBoardState == 16 ? 5 : 1;
                        this.listenKeyboardEvent(rightValue, 'hor');
                        break;
                    case 40:
                        const bottomValue = this.shifyKeyBoardState == 16 ? 5 : 1;
                        this.listenKeyboardEvent(bottomValue, 'ver');
                        break;
                }
            }
        };
        webtopUtility.addEventHandler('keydown', this.listenKeyDownEvent);

        this.listenKeyUpEvent = (e) => {
            const { currentComponentKey, selectedComponents } = this.state;
            if (e.keyCode == 16) {
                this.keyBoardType = null;
            }
            if (e.keyCode == 17) {
                this.ctrlKeyBoardState = null;
            }
            if (currentComponentKey || selectedComponents) {
                e = e || window.event;
                e.stopPropagation();
                e.preventDefault();
                if (e.keyCode == 16) {
                    this.shifyKeyBoardState = null;
                }
            }
        };
        webtopUtility.addEventHandler('keyup', this.listenKeyUpEvent);
    }

    handleListenMakeReportBlur(e) {
        e = e || window.event;
        e.preventDefault();
        this.listenKeyDownEvent && webtopUtility.removeEventHandler('keydown', this.listenKeyDownEvent);
        this.listenKeyUpEvent && webtopUtility.removeEventHandler('keyup', this.listenKeyUpEvent);
    }

    addResizeCanvasListener() {
        this.listenCanvasResizeEvent = () => {
            if (this.isMountedReportFlag) {
                this.setInitCoordinateOfComponent();
            }
        };
        webtopUtility.addEventHandler('resize', this.listenCanvasResizeEvent);
    }

    removeResizeCanvasListener() {
        this.listenCanvasResizeEvent && webtopUtility.removeEventHandler('resize', this.listenCanvasResizeEvent);
    }

    /*---------------------------------- mastPage setting start ---------------------------------*/
    handleViewMastPages() {
        const { reportTpl, isUpdateFormParams } = this.state;
        const { mastPages } = reportTpl || {};
        const total = mastPages && mastPages.length;
        this.setState({
            currentPageIndex: 0,
            currentPageInfo: { pageNum: 1, total: total || 1 },
            pageType: 'mastPage',
            isUpdateFormParams: !isUpdateFormParams,
        });
    }

    handleSelectedMastPage(mastPageIndex) {
        const { reportTpl, isUpdateFormParams } = this.state;
        const { mastPages } = reportTpl || {};
        const total = mastPages && mastPages.length;
        this.setState(
            {
                currentPageIndex: mastPageIndex,
                currentPageInfo: { pageNum: mastPageIndex + 1, total: total || 1 },
                pageType: 'mastPage',
                isUpdateFormParams: !isUpdateFormParams,
            },
            () => {
                this.cacheTemplateInNew(reportTpl);
            },
        );
    }
    /*---------------------------------- mastPage setting end ---------------------------------*/

    /*---------------------------------- page setting start ---------------------------------*/
    handleViewPages() {
        const { reportTpl, isUpdateFormParams } = this.state;
        const { pages } = reportTpl || {};
        const total = pages && pages.length;
        this.setState({
            currentPageIndex: 0,
            currentPageInfo: { pageNum: 1, total: total || 1 },
            pageType: 'page',
            isUpdateFormParams: !isUpdateFormParams,
        });
    }

    handleOpenSelectedPage(index) {
        const { reportTpl, isUpdateFormParams } = this.state;
        const { pages } = reportTpl || {};
        const total = pages && pages.length;
        this.setState(
            {
                currentPageIndex: index,
                currentPageInfo: { pageNum: index + 1, total: total || 1 },
                pageType: 'page',
                isUpdateFormParams: !isUpdateFormParams,
            },
            () => {
                this.cacheTemplateInNew(reportTpl);
            },
        );
    }

    handleSortPages(reportTpl, pageIndex, oldIndex) {
        const { isUpdateFormParams } = this.state;
        const { pages } = reportTpl || {};
        const total = pages && pages.length;
        this.setReportTemplateVersionCaches();
        this.setState(
            {
                currentPageIndex: pageIndex,
                currentPageInfo: { pageNum: pageIndex + 1, total: total || 1 },
                pageType: 'page',
                reportTpl: reportTpl,
                isUpdateFormParams: !isUpdateFormParams,
            },
            () => {
                this.cacheTemplateInNew(reportTpl);
            },
        );
    }

    handleChangeCurrentReport(reportTpl, pageIndex, info) {
        const updateState = {
            reportTpl: reportTpl,
            currentPageIndex: pageIndex,
            isUpdateFormParams: !this.state.isUpdateFormParams,
        };
        if (info) {
            updateState.currentPageInfo = info;
        }
        this.setReportTemplateVersionCaches();
        this.setState(updateState, () => {
            this.cacheTemplateInNew(reportTpl);
        });
    }

    handleDeleteCurrentPage(reportTpl, pageIndex, oldIndex, info) {
        const updateState = {
            reportTpl: reportTpl,
            currentPageIndex: pageIndex,
            isUpdateFormParams: !this.state.isUpdateFormParams,
        };
        if (info) {
            updateState.currentPageInfo = info;
        }
        this.setReportTemplateVersionCaches();
        this.setState(updateState, () => {
            this.cacheTemplateInNew(reportTpl);
        });
    }
    /*---------------------------------- page setting end ---------------------------------*/

    /*---------------------------------- init report setting start ---------------------------------*/
    initReportParamsSet() {
        const { lang, params } = this.props;
        const { partId } = params || {};
        const dataSourceId = uuid.v1();
        const pageId = uuid.v1();
        const mastPageId = uuid.v1();
        const reportConfig = getReportInitConfig(lang, partId);
        const reportAttributes = {};
        reportConfig.forEach((attr) => {
            reportAttributes[attr.name] = attr;
        });
        const mastPageConfig = getMastPageInitConfig(lang);
        const mastPageAttributes = {};
        mastPageConfig.forEach((config) => {
            mastPageAttributes[config.name] = config;
        });
        const pageConfig = getPageInitConfig(lang);
        const pageAttributes = {};
        pageConfig.forEach((config) => {
            pageAttributes[config.name] = config;
        });
        const dataSourceAttributes = getDimensionChartConfig(lang, true, partId);
        const dataSourceAttributeJson = {};
        dataSourceAttributes &&
            dataSourceAttributes.forEach((attribute) => {
                dataSourceAttributeJson[attribute.name] = attribute;
            });
        return {
            attributes: reportAttributes,
            dataSources: {
                ['_' + dataSourceId]: {
                    name: lang.measuringData,
                    type: 'dimensionChart',
                    id: dataSourceId,
                    attributes: dataSourceAttributeJson,
                },
            },
            mastPages: [
                {
                    id: mastPageId,
                    attributes: mastPageAttributes,
                    components: [],
                },
            ],
            pages: [
                {
                    id: pageId,
                    attributes: pageAttributes,
                    components: [],
                },
            ],
        };
    }

    cacheTemplateInNew(reportTpl) {
        const { partId } = this.props.params;
        const { currentPageIndex, pageType } = this.state;
        const { pages, mastPages } = reportTpl || {};
        let isCacheReportTemplate = false;
        if (currentPageIndex != null && pages && pageType != 'mastPage') {
            const { components, attributes } = pages[currentPageIndex] || [];
            if ((components && components.length) || (attributes && attributes.borderWidth && attributes.borderWidth.value)) {
                isCacheReportTemplate = true;
            }
        }
        if (currentPageIndex != null && mastPages && pageType == 'mastPage') {
            const { components, attributes } = mastPages[currentPageIndex] || [];
            if ((components && components.length) || (attributes && attributes.borderWidth && attributes.borderWidth.value)) {
                isCacheReportTemplate = true;
            }
        }
        if (isCacheReportTemplate) {
            webtopUtility.setLocalStorageItem('report_template', JSON.stringify({ modelId: partId, detail: reportTpl }));
        }
    }

    initReportPage() {
        const { lang } = this.props;
        const { partId } = this.props.params || {};
        let reportData = webtopUtility.getLocalStorageItem('report_template');
        let reportTemplate;
        let modelId;
        if (reportData) {
            try {
                reportData = JSON.parse(reportData);
                reportTemplate = reportData.detail;
                modelId = reportData.modelId;
            } catch (err) {
                console.log(err);
            }
        }
        if (reportTemplate && modelId == partId) {
            confirm({
                title: lang.systemDetectUnsavedTemplatesAndOpen,
                onOk: () => {
                    this.setReportTemplate(reportTemplate);
                },
                onCancel: () => {
                    webtopUtility.removeLocalStorageItem('report_template');
                    reportTemplate = this.initReportParamsSet();
                    this.setReportTemplate(reportTemplate);
                },
            });
        } else {
            reportTemplate = this.initReportParamsSet();
            this.setReportTemplate(reportTemplate);
        }
    }

    setReportTemplate(reportTemplate) {
        const { pages } = reportTemplate || {};
        let total = 1;
        if (pages && pages.length) {
            total = pages.length;
        }
        this.setState({
            reportTpl: reportTemplate,
            currentPageInfo: { total: total || 1, pageNum: 1 },
            currentPageIndex: 0,
            isUpdateFormParams: !this.state.isUpdateFormParams,
        });
    }
    /*---------------------------------- init report setting end ---------------------------------*/

    /*---------------------------------- operation back setting start ---------------------------------*/
    setReportTemplateVersionCaches(currentState) {
        const cacheTplVersions = this.cacheReportTemplateVersions || [];
        const cacheState = objectUtility.deepCloneObject(currentState || this.state);
        cacheTplVersions.unshift(cacheState);
        if (cacheTplVersions.length >= 50) {
            cacheTplVersions.pop();
        }
        this.cacheReportTemplateVersions = cacheTplVersions;
    }
    /*---------------------------------- operation back setting end ---------------------------------*/

    /*---------------------------------- current component setting start ---------------------------------*/
    handleCopyCurrentComponent(e) {
        // window.clipboardData.clearData();
        if (this.isComponentInputState) {
            return false;
        }
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.IsPasteComponents = true;
        this.copyComponentsPosition = {
            top: e.pageY,
            left: e.pageX,
        };
        const { reportTpl, currentPageIndex, currentComponentIndex, selectedComponents, pageType } = this.state;
        const { pages, mastPages } = reportTpl;
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex].components;
        }
        if (currentComponentIndex != null) {
            let component = pageComponents[currentComponentIndex];
            if (component) {
                component = objectUtility.deepCloneObject(component);
                component.id = uuid.v1();
                this.copyComponents = [component];
                this.copyComponentsPageIndex = currentPageIndex;
            }
        }

        if (selectedComponents) {
            const components = [];
            pageComponents &&
                pageComponents.forEach((component) => {
                    let selectedComponent = selectedComponents.find((item) => item.id == component.id);
                    if (selectedComponent) {
                        selectedComponent = objectUtility.deepCloneObject(component);
                        selectedComponent.id = uuid.v1();
                        components.push(selectedComponent);
                    }
                });
            this.copyComponents = components;
            this.copyComponentsPageIndex = currentPageIndex;
        }
        this.setState({
            rightClickSet: null,
        });
    }

    handlePasteCurrentComponent(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        if (!this.copyComponentsPosition || !this.copyComponents) {
            return;
        }
        const { reportTpl, currentPageIndex, currentComponentIndex, pageType } = this.state;
        const isEqualPage = this.copyComponentsPageIndex == currentPageIndex;
        const tpl = reportTpl ? objectUtility.deepCloneObject(reportTpl) : {};
        const { pages, mastPages } = tpl;
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex].components;
        }
        this.setReportTemplateVersionCaches();
        const copyComponents = this.copyComponents;
        const { top = 0, left = 0 } = this.copyComponentsPosition;
        const leftDiff = e.pageX - left || isEqualPage ? 10 : 0;
        const topDiff = e.pageY - top || isEqualPage ? 10 : 0;
        copyComponents &&
            copyComponents.forEach((item) => {
                item.id = uuid.v1();
                const { top, left, beginX, beginY, endX, endY } = item.attributes || {};
                top && (item.attributes.top.value = top.value + topDiff);
                left && (item.attributes.left.value = left.value + leftDiff);
                beginX && (item.attributes.beginX.value = beginX.value + leftDiff);
                beginY && (item.attributes.beginY.value = beginY.value + topDiff);
                endX && (item.attributes.endX.value = endX.value + leftDiff);
                endY && (item.attributes.endY.value = endY.value + topDiff);
            });
        if (pageType == 'mastPage') {
            mastPages[currentPageIndex].components = [].concat(pageComponents, copyComponents);
            tpl.mastPages = mastPages;
        } else {
            pages[currentPageIndex].components = [].concat(pageComponents, copyComponents);
            tpl.pages = pages;
        }
        this.IsPasteComponents = false;
        this.setState(
            {
                reportTpl: tpl,
                rightClickSet: null,
            },
            () => {
                this.cacheTemplateInNew(tpl);
            },
        );
    }

    handleDeleteCurrentComponent(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        if (e.button === 0) {
            this.deleteSelectedComponent();
        }
    }

    deleteSelectedComponent() {
        const { reportTpl, currentPageIndex, currentComponentIndex, selectedComponents, pageType } = this.state;
        const tpl = Object.assign({}, reportTpl);
        const { pages, mastPages } = tpl;
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex].components;
        }
        if (pageComponents) {
            const componentList = [];
            this.setReportTemplateVersionCaches();
            pageComponents &&
                pageComponents.forEach((component, index) => {
                    const selectedComponent = selectedComponents && selectedComponents.find((item) => item.index == index);
                    if (currentComponentIndex == index || selectedComponent) {
                        return;
                    }
                    componentList.push(component);
                });

            if (pageType == 'mastPage') {
                mastPages[currentPageIndex].components = componentList;
                tpl.mastPages = mastPages;
            } else {
                pages[currentPageIndex].components = componentList;
                tpl.pages = pages;
            }
            this.setState(
                {
                    reportTpl: tpl,
                    currentComponentKey: null,
                    currentComponentIndex: null,
                    selectedComponents: null,
                    rightClickSet: null,
                    updateCurrentPage: !this.state.updateCurrentPage,
                },
                () => {
                    this.cacheTemplateInNew(tpl);
                },
            );
        }
    }
    /*---------------------------------- current component setting end ---------------------------------*/

    /*---------------------------------- dataSource change start ---------------------------------*/
    handleDeleteDataSource(key, name) {
        const { lang } = this.props;
        confirm({
            title: lang.sureDeleteDataSource(name),
            onOk: () => {
                this.setReportTemplateVersionCaches();
                const { reportTpl, isUpdateFormParams } = this.state;
                const { dataSources } = reportTpl || {};
                let newDataSources = {};
                if (dataSources) {
                    newDataSources = Object.assign({}, dataSources);
                }
                const reportDataSources = this.reportDataSources;
                const deleteIndex = reportDataSources && reportDataSources.findIndex((source) => key == '_' + source.id && name == source.name);
                if (deleteIndex != -1) {
                    reportDataSources.splice(deleteIndex, 1);
                    this.reportDataSources = reportDataSources;
                }
                delete newDataSources[key];
                let tpl = Object.assign({}, reportTpl, { dataSources: newDataSources });
                this.setState(
                    {
                        reportTpl: tpl,
                        currentComponentKey: null,
                        isUpdateFormParams: !isUpdateFormParams,
                        updateDataSources: !this.state.updateDataSources,
                    },
                    () => {
                        this.cacheTemplateInNew(tpl);
                    },
                );
            },
            onCancel() {},
        });
    }

    handleDataSourcesFormChange(dataSource) {
        const { reportTpl, isUpdateFormParams } = this.state;
        this.setReportTemplateVersionCaches();
        const { dataSources } = reportTpl || {};
        let newDataSources = {};
        if (dataSources) {
            newDataSources = Object.assign({}, dataSources);
        }
        newDataSources['_' + dataSource.id] = objectUtility.deepCloneObject(dataSource);
        let tpl = Object.assign({}, reportTpl);
        tpl.dataSources = newDataSources;
        this.setState(
            {
                reportTpl: tpl,
                currentComponentKey: '_' + dataSource.id,
                isUpdateFormParams: !isUpdateFormParams,
                updateDataSources: !this.state.updateDataSources,
            },
            () => {
                this.cacheTemplateInNew(tpl);
            },
        );
    }

    handleListenDataSourceChange(dataSource) {
        const reportDataSources = this.reportDataSources;
        this.reportDataSources = objectUtility.adjustReportDataSources(dataSource, reportDataSources);
        this.setState({
            updateDataSources: !this.state.updateDataSources,
        });
    }
    /*---------------------------------- dataSource change end ---------------------------------*/

    /*---------------------------------- component tree select start ---------------------------------*/
    handleComponentTreeNodeSelect(key, index) {
        const updateState = {
            currentComponentKey: key,
        };
        if (index != 'dataSource') {
            updateState.currentComponentIndex = index;
            updateState.selectedComponents = null;
        }
        this.setState(updateState);
    }
    /*---------------------------------- component tree select end ---------------------------------*/

    /*---------------------------------- listen keyboard start ---------------------------------*/
    listenKeyboardEvent(value, direction) {
        const { currentComponentIndex, currentPageIndex, reportTpl, isUpdateFormParams, pageType, selectedComponents } = this.state;
        const tpl = reportTpl ? Object.assign({}, reportTpl) : {};
        const { pages, mastPages } = tpl;
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex].components;
        }
        if (pageComponents && (currentComponentIndex != null || selectedComponents)) {
            this.setReportTemplateVersionCaches();
            if (currentComponentIndex != null) {
                pageComponents = this.adjustPageComponentFieldValues(value, direction, pageComponents, currentComponentIndex);
            }
            if (selectedComponents) {
                selectedComponents.forEach((component) => {
                    const { index } = component;
                    pageComponents = this.adjustPageComponentFieldValues(value, direction, pageComponents, index);
                });
            }
            if (pageType == 'mastPage') {
                mastPages[currentPageIndex].components = pageComponents;
                tpl.mastPages = mastPages;
            } else {
                pages[currentPageIndex].components = pageComponents;
                tpl.pages = pages;
            }
            this.setState(
                {
                    reportTpl: tpl,
                    isUpdateFormParams: !isUpdateFormParams,
                    updateCurrentPage: !this.state.updateCurrentPage,
                },
                () => {
                    this.cacheTemplateInNew(tpl);
                },
            );
        }
    }

    adjustPageComponentFieldValues(value, direction, pageComponents, currentComponentIndex) {
        const currentComponent = pageComponents[currentComponentIndex];
        const { attributes, type } = currentComponent || {};
        let componentAttributes = objectUtility.deepCloneObject(attributes);
        if (type == 'line') {
            if (direction == 'hor') {
                if (componentAttributes.beginX) {
                    componentAttributes.beginX.value += value;
                }
                if (componentAttributes.endX) {
                    componentAttributes.endX.value += value;
                }
            } else if (direction == 'ver') {
                if (componentAttributes.beginY) {
                    componentAttributes.beginY.value += value;
                }
                if (componentAttributes.endY) {
                    componentAttributes.endY.value += value;
                }
            }
        } else {
            if (direction == 'hor') {
                if (componentAttributes.left) {
                    componentAttributes.left.value += value;
                }
            } else if (direction == 'ver') {
                if (componentAttributes.top) {
                    componentAttributes.top.value += value;
                }
            }
        }
        pageComponents[currentComponentIndex].attributes = componentAttributes;
        return pageComponents;
    }
    /*---------------------------------- listen keyboard end ---------------------------------*/

    /*---------------------------------- form change start ---------------------------------*/
    handleComponentFormParamsChange(attrs, tabKey) {
        const { currentComponentKey, currentComponentIndex, currentPageIndex, reportTpl, isUpdateFormParams, pageType } = this.state;
        const tpl = Object.assign({}, reportTpl);
        const { pages, dataSources, mastPages } = tpl || {};
        let style = {};
        if (tabKey == 'dataSources' && currentComponentKey) {
            this.setReportTemplateVersionCaches();
            const newDataSources = dataSources && Object.assign({}, dataSources);
            if (newDataSources) {
                newDataSources[currentComponentKey].attributes = attrs;
                newDataSources[currentComponentKey].name = attrs.dataSourceName && attrs.dataSourceName.value;
            }
            tpl.dataSources = newDataSources;
        }
        if (tabKey == 'components' && currentComponentKey) {
            this.setReportTemplateVersionCaches();
            if (currentComponentKey == 'report_one') {
                tpl.attributes = attrs;
            } else if (currentComponentKey == 'current_page') {
                if (pageType == 'mastPage') {
                    mastPages[currentPageIndex].attributes = attrs;
                    tpl.mastPages = mastPages;
                } else {
                    pages[currentPageIndex].attributes = attrs;
                    tpl.pages = pages;
                }
            } else {
                let currentPage = null;
                if (pageType == 'mastPage') {
                    currentPage = mastPages[currentPageIndex];
                } else {
                    currentPage = pages[currentPageIndex];
                }
                const currentComponents = currentPage ? currentPage.components : null;
                if (currentComponentIndex != null && currentComponents) {
                    currentComponents[currentComponentIndex].attributes = attrs;
                    currentPage.components = currentComponents;
                    if (pageType == 'mastPage') {
                        mastPages[currentPageIndex] = currentPage;
                        tpl.mastPages = mastPages;
                    } else {
                        pages[currentPageIndex] = currentPage;
                        tpl.pages = pages;
                    }
                }
                const { top, left, width, height, beginX, beginY, endX, endY } = attrs;
                if (top) {
                    style.top = top.value;
                }
                if (left) {
                    style.left = left.value;
                }
                if (width) {
                    style.width = width.value;
                }
                if (height) {
                    style.height = height.value;
                }
                if (beginX) {
                    style.beginX = beginX.value;
                }
                if (beginY) {
                    style.beginY = beginY.value;
                }
                if (endX) {
                    style.endX = endX.value;
                }
                if (endY) {
                    style.endY = endY.value;
                }
            }
        }
        this.setState(
            {
                reportTpl: tpl,
                isUpdateFormParams: !isUpdateFormParams,
                currentComponentStyle: style,
                updateCurrentPage: !this.state.updateCurrentPage,
            },
            () => {
                this.cacheTemplateInNew(tpl);
            },
        );
    }
    /*---------------------------------- form change end ---------------------------------*/

    /*---------------------------------- select component zoom type start ---------------------------------*/
    handleListenZoomComponent(e, type, style) {
        e = e || window.event;
        this.zoomComponentType = type;
        this.cloneCurrentReportPage();
        if (e.button === 2) {
            return false;
        }
        this.initCanvasScroll = this.canvasScroll;
        this.zoomComponentXY = {
            zoomX: e.pageX,
            zoomY: e.pageY,
        };
        this.setState({
            currentComponentStyle: style,
        });
        return true;
    }
    /*---------------------------------- select component zoom type end ---------------------------------*/

    handleListenComponentAttributeChange(item, key, currentIndex) {
        if (this.ctrlKeyBoardState) {
            return;
        }
        const { reportTpl, currentPageIndex, pageType, isUpdateFormParams } = this.state;
        const tpl = reportTpl && Object.assign({}, reportTpl);
        const { pages, mastPages } = tpl || {};
        let currentPageComponents = null;
        if (pageType == 'mastPage') {
            currentPageComponents = mastPages[currentPageIndex] && mastPages[currentPageIndex].components;
        } else {
            currentPageComponents = pages[currentPageIndex] && pages[currentPageIndex].components;
        }
        if (currentPageComponents && currentPageIndex != null) {
            if (currentIndex != null) {
                this.setReportTemplateVersionCaches();
                currentPageComponents[currentIndex] = item;
                if (pageType == 'mastPage') {
                    mastPages[currentPageIndex].components = currentPageComponents;
                    tpl.mastPages = mastPages;
                } else {
                    pages[currentPageIndex].components = currentPageComponents;
                    tpl.pages = pages;
                }
                this.setState(
                    {
                        reportTpl: tpl,
                        isUpdateFormParams: !isUpdateFormParams,
                        updateCurrentPage: !this.state.updateCurrentPage,
                    },
                    () => {
                        this.cacheTemplateInNew(tpl);
                    },
                );
            }
        }
    }

    /*---------------------------------- select or switch start ---------------------------------*/
    handleListenMoveComponent(e, item, index) {
        if (this.isComponentInputState) {
            return false;
        }
        const { selectedComponents } = this.state;
        e = e || window.event;
        if (this.keyBoardType == 16) {
            e.preventDefault();
        }
        e.stopPropagation();
        this.isComponentMove = true;
        this.cloneCurrentReportPage();
        if (e.button === 2) {
            this.rightClickObj = 'component';
            this.setRightClickEvent(e, item, index);
            return false;
        }
        this.initCanvasScroll = this.canvasScroll;
        this.initComponentMoveXY = {
            x: e.pageX,
            y: e.pageY,
        };
        if (index != null) {
            this.currentComponentXY = this.getCurrentComponentCoordinate(item);
        }
        if (this.ctrlKeyBoardState == 17) {
            if (!this.isMovePasteSelectedComponents) {
                this.isMovePasteSelectedComponents = true;
            }
        }
        if (selectedComponents) {
            const isMultipleComponentMove = !!selectedComponents.find((component) => component.id == item.id && component.index == index);
            isMultipleComponentMove ? this.resetMultipleComponentsInfo() : (this.isComponentMove = false);
        } else if (this.keyBoardType != 16) {
            const { currentComponentKey } = this.state;
            const currentState = {
                currentComponentKey: '_' + item.id,
                currentComponentIndex: index,
                selectedComponents: null,
            };
            if (currentComponentKey != '_' + item.id) {
                currentState.ReportParamsSetBox = Form.create()(ReportParamsSetBox);
            }
            this.setState(currentState);
        }
    }

    cloneCurrentReportPage() {
        const { pageType, currentPageIndex } = this.state;
        const { mastPages, pages } = this.state.reportTpl;
        let currentPage = null;
        if (pageType == 'mastPage') {
            currentPage = mastPages[currentPageIndex];
        } else {
            currentPage = pages[currentPageIndex];
        }
        this._currentPage = objectUtility.deepCloneObject(currentPage);
    }

    getCurrentComponentCoordinate(item) {
        const { attributes, type } = item || {};
        let currentComponentCoordinate = null;
        if (attributes) {
            let left = 0,
                top = 0,
                beginX = 0,
                beginY = 0,
                endX = 0,
                endY = 0;
            if (attributes.top) {
                top = attributes.top.value;
            }
            if (attributes.left) {
                left = attributes.left.value;
            }
            if (attributes.beginX) {
                beginX = attributes.beginX.value;
            }
            if (attributes.beginY) {
                beginY = attributes.beginY.value;
            }
            if (attributes.endX) {
                endX = attributes.endX.value;
            }
            if (attributes.endY) {
                endY = attributes.endY.value;
            }
            if (type == 'line') {
                currentComponentCoordinate = {
                    beginX: beginX || 0,
                    beginY: beginY || 0,
                    endX: endX || 0,
                    endY: endY || 0,
                };
            } else {
                currentComponentCoordinate = {
                    x: left || 0,
                    y: top || 0,
                };
            }
        }
        return currentComponentCoordinate;
    }

    setRightClickEvent(e, item, index) {
        const { top = 0, left = 0 } = this.boxCoordinate || {};
        const { selectedComponents } = this.state;
        const updateState = {
            rightClickSet: {
                top: e.pageY - top,
                left: e.pageX - left,
                display: 'block',
            },
        };
        if (!selectedComponents) {
            updateState.currentComponentKey = '_' + item.id;
            updateState.currentComponentIndex = index;
        }
        this.setState(updateState);
    }

    resetMultipleComponentsInfo() {
        const { selectedComponents, reportTpl, currentPageIndex, pageType } = this.state;
        const { pages, mastPages } = reportTpl;
        let pageComponents = [];
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components || [];
        } else {
            pageComponents = pages[currentPageIndex].components || [];
        }
        let selectedComponentList = [];
        if (selectedComponents) {
            selectedComponentList = [].concat(selectedComponents);
        }
        selectedComponentList.forEach((component) => {
            const { index } = component;
            const componentCoordinate = this.getCurrentComponentCoordinate(pageComponents[index]);
            if (componentCoordinate) {
                component.componentCoordinate = componentCoordinate;
            }
        });
        this.setState({
            currentComponentKey: null,
            currentComponentIndex: null,
            selectedComponents: selectedComponentList,
        });
    }

    setMultipleComponentsInfo(componentId, componentIndex, componentCoordinate) {
        const { selectedComponents, currentComponentIndex } = this.state;
        let selectedComponentList = [];
        if (selectedComponents) {
            selectedComponentList = [].concat(selectedComponents);
        }
        if (currentComponentIndex != null) {
            const { reportTpl, currentPageIndex, pageType } = this.state;
            const { pages, mastPages } = reportTpl;
            let pageComponents = [];
            if (pageType == 'mastPage') {
                pageComponents = mastPages[currentPageIndex].components || [];
            } else {
                pageComponents = pages[currentPageIndex].components || [];
            }
            const selectedComponent = pageComponents[currentComponentIndex] || {};
            if (selectedComponent) {
                const componentCoordinate = this.getCurrentComponentCoordinate(selectedComponent);
                componentCoordinate &&
                    selectedComponentList.push({
                        id: selectedComponent.id,
                        index: currentComponentIndex,
                        componentCoordinate: componentCoordinate,
                    });
            }
        }
        const currentSelectedComponentIndex = selectedComponentList.findIndex((component) => component.index == componentIndex && component.id == componentId);
        if (currentSelectedComponentIndex == -1) {
            selectedComponentList.push({
                id: componentId,
                index: componentIndex,
                componentCoordinate: componentCoordinate,
            });
        } else {
            selectedComponentList.splice(currentSelectedComponentIndex, 1);
        }
        this.setState({
            currentComponentKey: null,
            currentComponentIndex: null,
            selectedComponents: selectedComponentList,
        });
    }

    handleSelectComponent(e, item, index) {
        if (this.isComponentInputState) {
            return;
        }
        const { selectedComponents } = this.state;
        if (this.keyBoardType == 16) {
            this.setMultipleComponentsInfo(item.id, index, this.currentComponentXY);
        } else {
            const selectedComponent = selectedComponents && selectedComponents.find((component) => component.id == item.id);
            if (selectedComponent) {
                return;
            }
            const { currentComponentKey } = this.state;
            const currentState = {
                currentComponentKey: '_' + item.id,
                currentComponentIndex: index,
                selectedComponents: null,
            };
            if (currentComponentKey != '_' + item.id) {
                currentState.ReportParamsSetBox = Form.create()(ReportParamsSetBox);
            }
            this.setState(currentState);
        }
    }
    /*---------------------------------- select or switch end ---------------------------------*/

    /*---------------------------------- drag or drop start ---------------------------------*/
    handleListenDragEnter(ev) {
        if (this.isComponentInputState) {
            return;
        }
        ev = ev || window.event;
        ev.preventDefault();
        ev.stopPropagation();
    }

    handleListenDragOver(ev) {
        if (this.isComponentInputState) {
            return;
        }
        ev = ev || window.event;
        ev.preventDefault();
        ev.stopPropagation();
        if (this.isEndDragFlag) {
            return;
        }
        const { x, y } = this.dragOrDropInitXY || {};
        if (x === ev.pageX && y === ev.pageY) {
            return;
        }
        this.dragOrDropInitXY = {
            x: ev.pageX,
            y: ev.pageY,
        };
        return true;
    }

    handleListenDragLeave(ev) {
        if (this.isComponentInputState) {
            return;
        }
        ev = ev || window.event;
        ev.preventDefault();
        ev.stopPropagation();
        this.dragOrDropInitXY = null;
    }

    handleDragEnd(ev) {
        if (this.isComponentInputState) {
            return;
        }
        ev = ev || window.event;
        ev.preventDefault();
        ev.stopPropagation();
        const data = ev.dataTransfer;
        if (!data || !data.files[0]) {
            this.isEndDragFlag = true;
            return false;
        }
        const { lang } = this.props;
        const file = data.files[0];
        const imageReg = /image\/.*/i;
        if (!file.type || !file.type.match(imageReg)) {
            this.isEndDragFlag = true;
            Modal.error({
                title: lang.addOnlyImage,
            });
            return false;
        }
        this.addImageComponent(file);
    }

    addImageComponent(file) {
        const { lang } = this.props;
        const componentAttributes = getFormConfig(lang, 'image');
        let attributes = [];
        componentAttributes &&
            componentAttributes.forEach((item) => {
                let { value, name, valueSource, sourceFieldName } = item;
                if (name == 'imageData') {
                    value = file;
                }
                if (sourceFieldName) {
                    attributes.push({ name, valueSource, sourceFieldName });
                } else {
                    attributes.push({ value, name, valueSource });
                }
            });
        this.handleDragAndCreateReportComponent({
            type: 'image',
            id: uuid.v1(),
            attributes: attributes,
        });
    }
    /*---------------------------------- drag or drop end ---------------------------------*/

    /*---------------------------------- listen move event start ---------------------------------*/
    handleListenMouseDown(e) {
        e = e || window.event;
        if (e.button === 2) {
            if (!this.isComponentMove && !this.zoomComponentType) {
                const { currentComponentIndex, selectedComponents } = this.state;
                if (currentComponentIndex == null && !selectedComponents) {
                    return;
                }
                const { top = 0, left = 0 } = this.boxCoordinate || {};
                this.rightClickObj = 'canvas';
                this.setState({
                    rightClickSet: {
                        display: 'block',
                        top: e.pageY - top,
                        left: e.pageX - left,
                    },
                });
            }
        } else {
            if (this.isComponentInputState) {
                return;
            }
            const updateState = {
                rightClickSet: null,
            };
            this.initCanvasScroll = this.canvasScroll;
            if (this.componentItem && this.state.componentItemType) {
                const { type, attributes } = this.componentItem || {};
                this.dragOrDropInitXY = {
                    x: e.pageX,
                    y: e.pageY,
                };
                if (type == 'line') {
                    this.zoomComponentType = 'right';
                    this.zoomComponentXY = {
                        zoomX: e.pageX,
                        zoomY: e.pageY,
                    };
                }
                this.handleDragAndCreateReportComponent(this.componentItem, false);
                return;
            }
            if (!this.isComponentMove && !this.zoomComponentType) {
                updateState.currentComponentKey = null;
                updateState.currentComponentIndex = null;
                updateState.selectedComponents = null;
                if (!this.componentItem) {
                    document.onselectstart = () => {
                        return false;
                    };
                    this.boxSelectInitPosition = {
                        top: e.pageY - (this.boxCoordinate ? this.boxCoordinate.top : 0),
                        left: e.pageX - (this.boxCoordinate ? this.boxCoordinate.left : 0),
                        initPageX: e.pageX,
                        initPageY: e.pageY,
                    };
                }
            }
            this.setState(updateState);
        }
        return false;
    }

    handleListenMouseMove(e) {
        e = e || window.event;
        if (e.button === 2) {
            return false;
        }
        this.currentCoordinate = {
            pageX: e.pageX,
            pageY: e.pageY,
            scrollLeftDiff: 0,
            scrollTopDiff: 0,
        };
        if (this.initCanvasScroll) {
            this.currentCoordinate.scrollLeftDiff = this.canvasScroll.scrollLeft - this.initCanvasScroll.scrollLeft || 0;
            this.currentCoordinate.scrollTopDiff = this.canvasScroll.scrollTop - this.initCanvasScroll.scrollTop || 0;
        }
        this.updateComponentsSizeOrCoordinate(e, this.currentCoordinate);
        return true;
    }

    updateComponentsSizeOrCoordinate(e, coordinateDiff) {
        if (this.boxSelectInitPosition) {
            this.handleBoxSelectingComponents(coordinateDiff);
        }
        if (this.zoomComponentType) {
            this.listenComponentZoom(coordinateDiff);
        }
        if (this.isComponentInputState) {
            return;
        }
        e && e.preventDefault();
        if (this.isComponentMove && !this.isStartMoveComponent) {
            this.isStartMoveComponent = true;
            return true;
        }
        if (this.isComponentMove && this.isStartMoveComponent) {
            this.changeCurrentComponent(coordinateDiff);
        }
    }

    getReportSnapshot() {
        const currentState = objectUtility.deepCloneObject(this.state);
        if (currentState && this._currentPage) {
            const { pageType, currentPageIndex } = this.state;
            const { mastPages, pages } = currentState.reportTpl;
            if (pageType == 'mastPage') {
                mastPages[currentPageIndex] = this._currentPage;
            } else {
                pages[currentPageIndex] = this._currentPage;
            }
        }
        return currentState;
    }

    handleListenMouseUp(e) {
        e = e || window.event;
        const { isUpdateFormParams, isMovingComponent, isZoomingComponent, updateCurrentPage } = this.state;
        if ((this.isComponentMove && isMovingComponent) || (this.zoomComponentType && isZoomingComponent)) {
            if (this.isComponentInputState) {
                return;
            }
            const currentState = this.getReportSnapshot();
            currentState && this.setReportTemplateVersionCaches(currentState);
        }
        e.preventDefault();
        if (this.boxSelectInitPosition) {
            this.handleConfirmBoxSelectedComponents();
        }
        this.setState({
            isMovingComponent: false,
            isZoomingComponent: false,
            selectBoxPosition: null,
            isUpdateFormParams: !isUpdateFormParams,
            updateCurrentPage: !updateCurrentPage,
        });
        this._currentPage = null;
        this.isStartMoveComponent = false;
        this.isComponentMove = false;
        this.initComponentMoveXY = null;
        this.currentComponentXY = null;
        this.dragOrDropInitXY = null;
        this.zoomComponentType = null;
        this.zoomComponentXY = null;
        this.cacheReportTemplateInitInfo = null;
        this.boxSelectInitPosition = null;
        this.isMovePasteSelectedComponents = false;
        return false;
    }

    handleListenCanvasContextMenu(e) {
        e = e || window.event;
        const { currentComponentKey } = this.state;
        if (e.button === 2) {
            e.preventDefault();
            return false;
        }
    }
    /*---------------------------------- listen move event end ---------------------------------*/

    /*---------------------------------- box select setting start ---------------------------------*/
    handleBoxSelectingComponents(coordinateDiff) {
        if (!coordinateDiff || !this.boxSelectInitPosition) {
            return;
        }
        const $div = ReactDOM.findDOMNode(this.refs['make_report']);
        $div &&
            ($div.onselectstart = function () {
                return false;
            });
        const { pageX, pageY, scrollLeftDiff = 0, scrollTopDiff = 0 } = coordinateDiff;
        const { top = 0, left = 0, initPageX = 0, initPageY = 0 } = this.boxSelectInitPosition || {};
        const width = pageX - initPageX + scrollLeftDiff;
        const height = pageY - initPageY + scrollTopDiff;
        this.setState({
            isMovingComponent: true,
            selectBoxPosition: {
                top: height > 0 ? top : top + height,
                left: width > 0 ? left : left + width,
                width: Math.abs(width),
                height: Math.abs(height),
            },
        });
    }

    handleConfirmBoxSelectedComponents() {
        const { selectBoxPosition } = this.state;
        if (!selectBoxPosition) {
            return;
        }

        const { reportTpl, currentPageIndex, pageType } = this.state;
        const { pages, mastPages } = reportTpl;
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex].components;
        }
        const selectedComponentList = [];
        pageComponents &&
            pageComponents.forEach((item, index) => {
                const { type, attributes = {} } = item;
                const { top = {}, left = {}, width = {}, height = {}, beginX = {}, beginY = {}, endX = {}, endY = {} } = attributes;
                let widthValue = width.value || 0;
                let heightValue = height.value || 0;
                const isLine =
                    type == 'line' &&
                    beginX.value > selectBoxPosition.left &&
                    endX.value > selectBoxPosition.left &&
                    beginY.value > selectBoxPosition.top &&
                    endY.value > selectBoxPosition.top &&
                    beginX.value < selectBoxPosition.left + selectBoxPosition.width &&
                    endX.value < selectBoxPosition.left + selectBoxPosition.width &&
                    beginY.value < selectBoxPosition.top + selectBoxPosition.height &&
                    endY.value < selectBoxPosition.top + selectBoxPosition.height;

                if (
                    isLine ||
                    (type != 'line' &&
                        top.value > selectBoxPosition.top &&
                        left.value > selectBoxPosition.left &&
                        widthValue + left.value < selectBoxPosition.left + selectBoxPosition.width &&
                        heightValue + top.value < selectBoxPosition.top + selectBoxPosition.height)
                ) {
                    selectedComponentList.push({
                        id: item.id,
                        index: index,
                        componentCoordinate: this.getCurrentComponentCoordinate(item),
                    });
                }
            });
        const $div = ReactDOM.findDOMNode(this.refs['make_report']);
        $div && ($div.onselectstart = null);
        selectedComponentList.length &&
            this.setState({
                currentComponentKey: null,
                currentComponentIndex: null,
                selectedComponents: selectedComponentList,
            });
    }
    /*---------------------------------- listen move event end ---------------------------------*/

    /*---------------------------------- zoom component setting start ---------------------------------*/
    getAdjustedValue(oldValue, newValue, componentType) {
        let adjustedValue = oldValue;
        if (componentType == 'image') {
            return newValue;
        }
        if (oldValue != newValue) {
            adjustedValue = Math.round(newValue / 10) * 10;
        }
        return adjustedValue;
    }

    listenComponentZoom(coordinateDiff) {
        if (!coordinateDiff) {
            return;
        }
        const { reportTpl, currentComponentKey, currentPageIndex, currentComponentIndex, pageType } = this.state;
        const tpl = reportTpl ? Object.assign({}, reportTpl) : {};
        const { pages, mastPages } = tpl;
        const { zoomX = 0, zoomY = 0 } = this.zoomComponentXY || {};
        const zoomType = this.zoomComponentType;
        if (!zoomType || !currentComponentKey || currentPageIndex == null) {
            return;
        }
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex].components;
        }
        if (pageComponents && currentComponentIndex != null) {
            const { attributes, type } = pageComponents[currentComponentIndex] || {};
            const componentAttributes = Object.assign({}, attributes);
            const changeStyle = this.getZoomComponentValue(
                {
                    zoomX: Math.round(coordinateDiff.pageX - zoomX + coordinateDiff.scrollLeftDiff),
                    zoomY: Math.round(coordinateDiff.pageY - zoomY + coordinateDiff.scrollTopDiff),
                },
                type,
            );
            const { top, left, width, height, beginX, beginY, endX, endY } = changeStyle || {};
            if (type == 'line') {
                componentAttributes.zoomType && (componentAttributes.zoomType.value = zoomType);
                if (componentAttributes.beginX && beginX !== undefined) {
                    componentAttributes.beginX.value = beginX;
                }
                if (componentAttributes.beginY && beginY !== undefined) {
                    componentAttributes.beginY.value = beginY;
                }
                if (componentAttributes.endX && endX !== undefined) {
                    componentAttributes.endX.value = endX;
                }
                if (componentAttributes.endY && endY !== undefined) {
                    componentAttributes.endY.value = endY;
                }
            } else {
                if (componentAttributes.top && top !== undefined) {
                    componentAttributes.top.value = this.getAdjustedValue(componentAttributes.top.value, top, type);
                }
                if (componentAttributes.left && left !== undefined) {
                    componentAttributes.left.value = this.getAdjustedValue(componentAttributes.left.value, left, type);
                }
                if (componentAttributes.width && width !== undefined && width > 0) {
                    componentAttributes.width.value = this.getAdjustedValue(componentAttributes.width.value, width, type);
                }
                if (componentAttributes.height && height !== undefined && height > 0) {
                    componentAttributes.height.value = this.getAdjustedValue(componentAttributes.height.value, height, type);
                }
            }
            pageComponents[currentComponentIndex].attributes = componentAttributes;
            if (pageType == 'mastPage') {
                mastPages[currentPageIndex].components = pageComponents;
                tpl.mastPages = mastPages;
            } else {
                pages[currentPageIndex].components = pageComponents;
                tpl.pages = pages;
            }
            this.setState(
                {
                    reportTpl: tpl,
                    isZoomingComponent: true,
                    updateCurrentPage: !this.state.updateCurrentPage,
                },
                () => {
                    this.cacheTemplateInNew(tpl);
                },
            );
        }
    }

    getZoomComponentValue(zoomXY, componentType) {
        const { currentComponentStyle } = this.state;
        const newStyle = currentComponentStyle ? Object.assign({}, currentComponentStyle) : {};
        const { top, left, width, height, beginX, beginY, endX, endY } = newStyle || {};
        const type = this.zoomComponentType;
        const { zoomX = 0, zoomY = 0 } = zoomXY || {};
        const imageZoomRate = (height && width / height) || 1;
        switch (type) {
            case 'nw':
                let adjustedTop = top + zoomY;
                let adjustedLeft = left + zoomX;
                let adjustedWidth = width - zoomX;
                let adjustedHeight = height - zoomY;
                if (componentType == 'image') {
                    if (adjustedHeight < 2) {
                        return;
                    }
                    adjustedWidth = Math.round(adjustedHeight * imageZoomRate);
                    adjustedLeft = adjustedLeft + width - zoomX - adjustedWidth;
                }
                newStyle.top = adjustedTop;
                newStyle.left = adjustedLeft;
                newStyle.width = adjustedWidth;
                newStyle.height = adjustedHeight;
                break;
            case 'n':
                newStyle.top = top + zoomY;
                newStyle.height = height - zoomY;
                break;
            case 'ne':
                adjustedTop = top + zoomY;
                adjustedWidth = width + zoomX;
                adjustedHeight = height - zoomY;
                if (componentType == 'image') {
                    if (adjustedHeight < 2) {
                        return;
                    }
                    adjustedWidth = Math.round(adjustedHeight * imageZoomRate);
                }
                newStyle.top = adjustedTop;
                newStyle.width = adjustedWidth;
                newStyle.height = adjustedHeight;
                break;
            case 'w':
                newStyle.left = left + zoomX;
                newStyle.width = width - zoomX;
                break;
            case 'e':
                newStyle.width = width + zoomX;
                break;
            case 'sw':
                adjustedLeft = left + zoomX;
                adjustedWidth = width - zoomX;
                adjustedHeight = height + zoomY;
                if (componentType == 'image') {
                    if (adjustedWidth < 2) {
                        return;
                    }
                    adjustedHeight = Math.round(adjustedWidth / imageZoomRate);
                }
                newStyle.left = adjustedLeft;
                newStyle.width = adjustedWidth;
                newStyle.height = adjustedHeight;
                break;
            case 's':
                newStyle.height = height + zoomY;
                break;
            case 'se':
                adjustedWidth = width + zoomX;
                adjustedHeight = height + zoomY;
                if (componentType == 'image') {
                    if (zoomX > zoomY) {
                        if (adjustedWidth < 2) {
                            return;
                        }
                        adjustedHeight = Math.round(adjustedWidth / imageZoomRate);
                    } else {
                        if (adjustedHeight < 2) {
                            return;
                        }
                        adjustedWidth = Math.round(adjustedHeight * imageZoomRate);
                    }
                }
                newStyle.width = adjustedWidth;
                newStyle.height = adjustedHeight;
                break;
            case 'left':
                newStyle.beginX = beginX + zoomX;
                newStyle.beginY = beginY + zoomY;
                break;
            case 'right':
                newStyle.endX = endX + zoomX;
                newStyle.endY = endY + zoomY;
                break;
        }
        return newStyle;
    }
    /*---------------------------------- zoom component setting end ---------------------------------*/

    /*---------------------------------- init component start ---------------------------------*/
    handleCreateMultipleReportComponents(components) {
        const { reportTpl, currentPageIndex, pageType } = this.state;
        const tpl = reportTpl ? objectUtility.deepCloneObject(reportTpl) : {};
        const { pages, mastPages } = tpl;
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex].components;
        }
        if (pageComponents) {
            this.setReportTemplateVersionCaches();
            components &&
                components.forEach((item) => {
                    const dataSourceNameAttribute = item.attributes && item.attributes.DataSourceName;
                    if (dataSourceNameAttribute) {
                        const reportDataSources = this.reportDataSources;
                        const { type } = dataSourceNameAttribute.controlProps || {};
                        let dataName = '';
                        reportDataSources &&
                            reportDataSources.forEach((source) => {
                                if (type == source.type) {
                                    dataName = source.name;
                                }
                            });
                        item.attributes.DataSourceName.value = dataSourceNameAttribute.value || dataName;
                    }
                });

            pageComponents = [].concat(pageComponents, components);
            if (pageType == 'mastPage') {
                mastPages[currentPageIndex].components = pageComponents;
                tpl.mastPages = mastPages;
            } else {
                pages[currentPageIndex].components = pageComponents;
                tpl.pages = pages;
            }
            this.componentItem = null;
            this.setState(
                {
                    reportTpl: tpl,
                    currentComponentKey: null,
                    currentComponentIndex: null,
                    selectedComponents: null,
                    componentItemType: '',
                },
                () => {
                    this.cacheTemplateInNew(tpl);
                },
            );
        }
    }

    handleSelectAddComponent(component) {
        this.componentItem = component;
        this.setState({
            componentItemType: component.type,
        });
    }

    handleDragAndCreateReportComponent(component, isDrag = true) {
        if (!component || !this.dragOrDropInitXY) {
            return null;
        }
        const { x = 0, y = 0 } = this.dragOrDropInitXY || {};
        const { top = 0, left = 0 } = this.boxCoordinate || {};
        const { reportTpl, currentPageIndex, pageType } = this.state;
        const tpl = reportTpl ? Object.assign({}, reportTpl) : {};
        const { pages = [], mastPages = [] } = tpl;
        this.isEndDragFlag = false;
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex] && mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex] && pages[currentPageIndex].components;
        }
        this.setReportTemplateVersionCaches();
        let componentsLength = (pageComponents && pageComponents.length) || 0;
        const attributes = component.attributes ? [].concat(component.attributes) : component.attributes;
        const newAttributes = {};
        const componentPositionStyle = component.type == 'line' ? {} : null;
        attributes &&
            attributes.forEach((item) => {
                if (component.type == 'line') {
                    if (item.name == 'beginX') {
                        item.value = x ? x - left : 0;
                        componentPositionStyle.beginX = item.value;
                    } else if (item.name == 'beginY') {
                        item.value = y ? y - top : 0;
                        componentPositionStyle.beginY = item.value;
                    } else if (item.name == 'endX') {
                        item.value = x ? x - left : 0;
                        if (isDrag) {
                            item.value = x ? x - left + 20 : 0;
                        }
                        componentPositionStyle.endX = item.value;
                    } else if (item.name == 'endY') {
                        item.value = y ? y - top : 0;
                        componentPositionStyle.endY = item.value;
                    }
                } else {
                    if (item.name == 'top') {
                        !item.value && (item.value = y ? y - top : 0);
                    } else if (item.name == 'left') {
                        !item.value && (item.value = x ? x - left : 0);
                    }
                }
                if (item.name == 'DataSourceName') {
                    const reportDataSources = this.reportDataSources;
                    const { type } = item.controlProps || {};
                    let dataName = '';
                    reportDataSources &&
                        reportDataSources.forEach((source) => {
                            if (type == source.type) {
                                dataName = source.name;
                            }
                        });
                    newAttributes[item.name] = { name: item.name, value: item.value || dataName, valueSource: item.valueSource };
                    return;
                }
                newAttributes[item.name] = { name: item.name, value: item.value, valueSource: item.valueSource };
            });
        pageComponents[componentsLength] = { id: component.id, type: component.type, attributes: newAttributes };
        if (pageType == 'mastPage') {
            mastPages[currentPageIndex].components = pageComponents;
            tpl.mastPages = mastPages;
        } else {
            pages[currentPageIndex].components = pageComponents;
            tpl.pages = pages;
        }
        this.componentItem = null;
        const updateState = {
            reportTpl: tpl,
            currentComponentKey: '_' + component.id,
            currentComponentIndex: componentsLength,
            selectedComponents: null,
            componentItemType: '',
            updateCurrentPage: !this.state.updateCurrentPage,
        };
        !isDrag && (updateState.currentComponentStyle = componentPositionStyle);
        this.setState(updateState, () => {
            const $div = ReactDOM.findDOMNode(this.refs['make_report']);
            $div && $div.focus();
            this.cacheTemplateInNew(tpl);
        });
    }
    /*---------------------------------- init component end ---------------------------------*/

    /*---------------------------------- move component setting start ---------------------------------*/
    changeCurrentComponent(coordinateDiff) {
        if (!coordinateDiff) {
            return;
        }
        const { currentComponentIndex, selectedComponents, reportTpl } = this.state;
        const currentComponentPosition = this.currentComponentXY;
        const initPosition = this.initComponentMoveXY;
        const { pageX = 0, pageY = 0, scrollLeftDiff = 0, scrollTopDiff = 0 } = coordinateDiff;
        let deltaX = pageX + scrollLeftDiff;
        let deltaY = pageY + scrollTopDiff;
        if (initPosition) {
            deltaX = deltaX - initPosition.x;
            deltaY = deltaY - initPosition.y;
        }
        deltaX = deltaX && Math.round(deltaX);
        deltaY = deltaY && Math.round(deltaY);
        if (deltaX != null && deltaY != null) {
            let tpl = Object.assign({}, reportTpl);
            if (this.ctrlKeyBoardState == 17 && this.isMovePasteSelectedComponents) {
                this.isMovePasteSelectedComponents = false;
                tpl = this.setMovePastePageComponents(tpl);
            }
            if (currentComponentIndex != null) {
                tpl = this.adjustReportTemplateData(deltaX, deltaY, currentComponentIndex, currentComponentPosition, tpl);
            }
            if (selectedComponents) {
                selectedComponents.forEach((item) => {
                    const { index, componentCoordinate } = item;
                    tpl = this.adjustReportTemplateData(deltaX, deltaY, index, componentCoordinate, tpl);
                });
            }
            this.setState(
                {
                    reportTpl: tpl,
                    isMovingComponent: true,
                    updateCurrentPage: !this.state.updateCurrentPage,
                },
                () => {
                    this.cacheTemplateInNew(tpl);
                },
            );
        }
    }

    setMovePastePageComponents(tpl) {
        const { selectedComponents, currentComponentIndex, pageType, currentPageIndex } = this.state;
        const { pages, mastPages } = tpl || {};
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex].components;
        }
        if (currentComponentIndex != null) {
            const component = objectUtility.deepCloneObject(pageComponents[currentComponentIndex] || {});
            pageComponents[currentComponentIndex] = this.adjustDimensionComponent(pageComponents[currentComponentIndex]);
            component.id = uuid.v1();
            pageComponents.push(component);
        }
        if (selectedComponents) {
            selectedComponents.forEach((item) => {
                let component = pageComponents.find((pageComponent) => pageComponent.id == item.id);
                if (component) {
                    let newComponent = objectUtility.deepCloneObject(component);
                    component = this.adjustDimensionComponent(component);
                    newComponent.id = uuid.v1();
                    pageComponents.push(newComponent);
                }
            });
        }
        if (pageType == 'mastPage') {
            tpl.mastPages[currentPageIndex].components = pageComponents;
        } else {
            tpl.pages[currentPageIndex].components = pageComponents;
        }
        return tpl;
    }

    adjustDimensionComponent(component) {
        const { attributes, type } = component;
        const dataSources = this.reportDataSources;
        if (type == 'tidyDimensionChart') {
            const dimensionNameValue = attributes && attributes.dimensionName && attributes.dimensionName.value;
            if (dimensionNameValue) {
                const dimensionNameLength = dimensionNameValue.length;
                const valueUpper = dimensionNameValue.toUpperCase();
                const currentDimension = valueUpper.slice(0, dimensionNameLength - 3);
                const dataSourceName = attributes && attributes.DataSourceName && attributes.DataSourceName.value;
                const { data } = (dataSources && dataSources.find((item) => item.name == dataSourceName)) || {};
                if (data) {
                    const dimensions = data.dimensions;
                    let dimensionIndex = dimensions && dimensions.findIndex((item) => item.code && item.code.toUpperCase() == valueUpper);
                    if (dimensionIndex > -1) {
                        const newDimensionName = attributes.dimensionName;
                        const nextDimension = dimensions[dimensionIndex + 1];
                        if (nextDimension) {
                            component.attributes.dimensionName = Object.assign({}, newDimensionName, { value: nextDimension.code });
                        }
                    }
                }
            }
        }
        return component;
    }

    adjustReportTemplateData(deltaX, deltaY, currentComponentIndex, currentComponentPosition, tpl) {
        const { currentPageIndex, pageType, selectedComponents } = this.state;
        const { pages, mastPages } = tpl;
        let pageComponents = null;
        if (pageType == 'mastPage') {
            pageComponents = mastPages[currentPageIndex].components;
        } else {
            pageComponents = pages[currentPageIndex].components;
        }
        const { x, y, beginX, beginY, endX, endY } = currentComponentPosition || {};
        if (pageComponents && (currentComponentIndex != null || selectedComponents)) {
            if (selectedComponents && this.shifyKeyBoardState != 16) {
                deltaX = deltaX - (deltaX % 10);
                deltaY = deltaY - (deltaY % 10);
            }
            const { attributes, type } = pageComponents[currentComponentIndex] || {};
            let componentAttributes = attributes;
            if (type == 'line') {
                if (componentAttributes.beginY) {
                    componentAttributes.beginY.value = beginY ? beginY + deltaY : deltaY;
                }
                if (componentAttributes.beginX) {
                    componentAttributes.beginX.value = beginX ? beginX + deltaX : deltaX;
                }
                if (componentAttributes.endX) {
                    componentAttributes.endX.value = endX ? endX + deltaX : deltaX;
                }
                if (componentAttributes.endY) {
                    componentAttributes.endY.value = endY ? endY + deltaY : deltaY;
                }
            } else {
                if (componentAttributes.top) {
                    let topCoordinateValue = y ? y + deltaY : deltaY;
                    if (type != 'measuredValueInfo' && !selectedComponents && this.shifyKeyBoardState != 16) {
                        topCoordinateValue = topCoordinateValue - (topCoordinateValue % 10);
                    }
                    componentAttributes.top.value = topCoordinateValue;
                }
                if (componentAttributes.left) {
                    let leftCoordinateValue = x ? x + deltaX : deltaX;
                    if (type != 'measuredValueInfo' && !selectedComponents && this.shifyKeyBoardState != 16) {
                        leftCoordinateValue = leftCoordinateValue - (leftCoordinateValue % 10);
                    }
                    componentAttributes.left.value = leftCoordinateValue;
                }
            }
            pageComponents[currentComponentIndex].attributes = componentAttributes;
            if (pageType == 'mastPage') {
                mastPages[currentPageIndex].components = pageComponents;
                tpl.mastPages = mastPages;
            } else {
                pages[currentPageIndex].components = pageComponents;
                tpl.pages = pages;
            }
        }
        return tpl;
    }
    /*---------------------------------- move component setting end ---------------------------------*/

    /*---------------------------------- report data start ---------------------------------*/
    handleSaveReportTemplate(options) {
        if (!this.isSaveReportFinishedFlag) {
            return;
        }
        this.isSaveReportFinishedFlag = false;
        this.createReportTemplate(options);
    }

    handleSortCurrentPageComponents(components, index) {
        const { currentPageIndex, reportTpl, isUpdateFormParams, pageType, updateCurrentPage } = this.state;
        let tpl = Object.assign({}, reportTpl);
        const { pages, mastPages } = tpl;
        this.setReportTemplateVersionCaches();
        if (pageType == 'mastPage') {
            mastPages[currentPageIndex].components = components;
            tpl.mastPages = mastPages;
        } else {
            pages[currentPageIndex].components = components;
            tpl.pages = pages;
        }
        this.setState({
            reportTpl: tpl,
            currentComponentIndex: index,
            selectedComponents: null,
            isUpdateFormParams: !isUpdateFormParams,
            updateCurrentPage: !updateCurrentPage,
        });
    }

    createReportTemplate(options) {
        const { setError, lang } = this.props;
        const { partId, regionId } = this.props.params;
        reportApi
            .createReport({ report: options })
            .then(({ request, body }) => {
                if (this.isMountedReportFlag) {
                    this.isSaveReportFinishedFlag = true;
                    this.cacheReportTemplateVersions = [];
                    message.success(lang.addSuccessfully);
                    webtopUtility.removeLocalStorageItem('report_template');
                    const { id } = body.report;
                    let editReportUrl = `/reports/${id}/edit`;
                    if (partId) {
                        editReportUrl = `/parts/${partId}/reports/${id}/edit`;
                        if (regionId) {
                            editReportUrl = `/parts/${partId}/regions/${regionId}/reports/${id}/edit`;
                        }
                    }
                    const search = apiUtility.getSearch();
                    this.context.router.push(editReportUrl + search);
                }
            })
            .then(() => {
                this.getReportListOfCurrentPart();
            })
            .catch((err) => {
                if (this.isMountedReportFlag) {
                    this.isSaveReportFinishedFlag = true;
                    setError && setError(err);
                }
            });
    }
}

MakeReportPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: MakeReportPage,
    stateProps: ['lang', 'repositories'],
    actionProps: ['setError', 'listReportTemplatesRequest', 'listRepositories'],
});
