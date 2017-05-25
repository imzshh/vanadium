/**
 * Created by benyue.liu on 2017/4/14.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import ControlChartControl from './controlChart/ControlChartControl';
import CIIChartControl from './ciiChart/CIIChartControl';
import CpOrPpChartControl from './cpOrPpChart/CpOrPpChartControl';
import DataSourceCollectionControl from './DataSourceCollectionControl';
import DimensionAttributeControl from './dimensionAttribute/DimensionAttributeControl';
import DimensionChartControl from './dimensionChart/DimensionChartControl';
import HistogramChartControl from './histogramChart/HistogramChartControl';
import ImageControl from './image/ImageControl';
import LineControl from './line/LineControl';
import MakeReportToolBox from './MakeReportToolBox';
import NodeControl from './node/NodeControl';
import ParetoChartControl from './paretoChart/ParetoChartControl';
import PartSizeQualificationRateControl from './partSizeQualificationRate/PartSizeQualificationRateControl';
import ProductQualityReportControl from './productQualityReport/ProductQualityReportControl';
import QualificationRateChartControl from './qualificationRateChart/QualificationRateChartControl';
import ReportHeaderToolControl from './ReportHeaderToolControl';
import ReportParamsSetBox from './ReportParamsSetBox';
import SixSigmaChartControl from './sixSigmaChart/SixSigmaChartControl';
import TendencyChartControl from './tendencyChart/TendencyChartControl';
import TextControl from './text/TextControl';
import ZoomComponent from './ZoomComponent';
import {Form} from 'antd';
import uuid from 'node-uuid';
import * as reportApi from '../apis/reportApi';

class MakeReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentReport: [],
            currentReportName: '',
            currentComponentId: null,
            currentComponentStyle: null,
            initZoomComponent: false,
            pageComponents: [],
            currentPageId: null,
            ReportParamsSetBox: Form.create()(ReportParamsSetBox),
            reportFormItems: [],
            pageFormItems: [],
            pageDataSource: [],
            dataSourceConfigs: [],
            currentDataSourceConfig: null,
            paramsSetTabKey: 'report',
            currentPageInfo: null,
            rightClickSet: null
        };
        this.initComponentMoveXY = null;
        this.isComponentMove = false;
        this.curentComponentXY = null;
        this.dragOrDropInitXY = null;
        this.zoomComponentType = null;
        this.zoomComponentXY = null;
        this.boxCoordinate = null;
    }

    render(){
        const {lang,params} = this.props;
        const {currentReport,currentComponentId,initZoomComponent,pageComponents,ReportParamsSetBox,currentPageId,dataSourceConfigs,
            reportFormItems,rightClickSet,currentReportName,pageFormItems,paramsSetTabKey,pageDataSource,currentDataSourceConfig,currentPageInfo} = this.state;
        let currentComponent = [];
        const reportItems = [];
        let componentList = pageComponents ? [].concat(pageComponents) : [];
        componentList.forEach((item,index) => {
            const {type} = item || {};
            let ComponentType = null;
            let selected = false;
            let componentDataSource = null;
            switch (type){
                case 'controlChart':
                    ComponentType = ControlChartControl;
                    break;
                case 'ciiChart':
                    ComponentType = CIIChartControl;
                    break;
                case 'cpOrPpChart':
                    ComponentType = CpOrPpChartControl;
                    break;
                case 'dimensionAttribute':
                    ComponentType = DimensionAttributeControl;
                    componentDataSource = pageDataSource;
                    break;
                case 'dimensionChart':
                    ComponentType = DimensionChartControl;
                    componentDataSource = pageDataSource;
                    break;
                case 'histogramChart':
                    ComponentType = HistogramChartControl;
                    break;
                case 'image':
                    ComponentType = ImageControl;
                    break;
                case 'line':
                    ComponentType = LineControl;
                    break;
                case 'node':
                    ComponentType = NodeControl;
                    break;
                case 'paretoChart':
                    ComponentType = ParetoChartControl;
                    break;
                case 'partSizeQualificationRate':
                    ComponentType = PartSizeQualificationRateControl;
                    componentDataSource = pageDataSource;
                    break;
                case 'productQualityReport':
                    ComponentType = ProductQualityReportControl;
                    break;
                case 'qualificationRateChart':
                    ComponentType = QualificationRateChartControl;
                    break;
                case 'sixSigmaChart':
                    ComponentType = SixSigmaChartControl;
                    break;
                case 'tendencyChart':
                    ComponentType = TendencyChartControl;
                    break;
                case 'text':
                    ComponentType = TextControl;
                    componentDataSource = pageDataSource;
                    break;
            }
            if(!ComponentType){
                return null;
            }
            if(currentComponentId === item.id && initZoomComponent){
                selected = true;
                currentComponent = item;
                reportItems.push(<ZoomComponent key={index} current={item}
                                                onZoom={this.handleListenZoomComponent.bind(this)}/>);
            }
            reportItems.push(<ComponentType component={item} key={item.id} index={index} dataSource={componentDataSource} selected={selected}
                                            reportAttributes={reportFormItems} pageAttributes={pageFormItems} pageSetting={currentPageInfo}
                                            onTextChange={this.handleListenTextChange.bind(this)}
                                                onSet={this.handleSelectComponent.bind(this)}/>);
        });
        const {zoom} = objectUtility.integratedReportComponentData({component: {attributes: reportFormItems}});
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-make-report-page">
                        <div className="v-make-report-tool">
                            <MakeReportToolBox onSet={this.handleSetReport.bind(this)}/>
                        </div>
                        <div className="v-report-header">
                            <ReportHeaderToolControl report={currentReport} page={pageComponents} pageId={currentPageId}
                                                     reportAttributes={reportFormItems} pageAttributes={pageFormItems} dataSourceConfigs={dataSourceConfigs}
                                                     router={this.context.router} params={params} name={currentReportName}
                                                     onPage={this.handleGetCurrentPageInfo.bind(this)}
                                                     onChangeReport={this.handleChangeCurrentReport.bind(this)}/>
                        </div>
                        <div id="make_report" className="v-make-report-content">
                            <div className="v-report-canvas">
                                <div className="v-report-canvas-content">
                                    <div id="make_report_canvas" className="v-canvas-component-container" style={{zoom: zoom || 1}}
                                         onMouseDown={this.handleListenMouseDown.bind(this)} onContextMenu={this.handleListenCanvasContextMenu.bind(this)}
                                         onMouseMove={this.handleListenMouseMove.bind(this)} onMouseUp={this.handleListenMouseUp.bind(this)}
                                         onDragOver={this.handleListenDragOver.bind(this)} onDrop={this.handleDragEnd.bind(this)}>
                                        <ul className="v-report-canvas-content-tools" style={rightClickSet}>
                                            <li onMouseDown={this.handleDeleteCurrentComponent.bind(this)}>{lang.delete}</li>
                                        </ul>
                                        {reportItems}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="v-make-report-set">
                            <ReportParamsSetBox component={currentComponent} dataSource={pageDataSource} reportFormItems={reportFormItems}
                                                pageFormItems={pageFormItems} selectKey={paramsSetTabKey} dataSourceConfig={currentDataSourceConfig}
                                                onReportChange={this.handleReportFormParamsChange.bind(this)}
                                                onPageChange={this.handlePageFormParamsChange.bind(this)}
                                                onComponentChange={this.handleComponentFormParamsChange.bind(this)}
                                                onDataSourceChange={this.handleDataSourceFormParamsChange.bind(this)}
                                                onTabChange={this.handleParamsSetTabChange.bind(this)}/>
                        </div>
                    </div>
                    <div className="v-report-data-source">
                        <DataSourceCollectionControl dataSources={dataSourceConfigs} report={currentReport} sourceData={pageDataSource}
                                                     onDataSourceChange={this.handleListenDataSourceChange.bind(this)}
                                                     onChange={this.handleListenDataSourceSelect.bind(this)}/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedReportFlag = true;
        webtopUtility.removeLocalStorageItem('report_template');
        const $div = document.getElementById('make_report');
        const $canvas = document.getElementById('make_report_canvas');
        this.boxCoordinate = {
            top: $div.offsetTop + $canvas.offsetTop,
            left: $div.offsetLeft + $canvas.offsetLeft,
        };
        this.addResizeCanvasListener();
        this.initReportPage();
    }

    componentWillUnmount(){
        this.isMountedReportFlag = false;
        this.removeResizeCanvasListener();
    }

    handleGetCurrentPageInfo(page){
        this.setState({
            currentPageInfo: page
        });
    }

    handleListenDataSourceSelect(configs,config){
        this.setState({
            dataSourceConfigs: configs,
            currentDataSourceConfig: config,
            paramsSetTabKey: 'dataSource'
        });
    }

    addResizeCanvasListener(){
        if(window.addEventListener){
            window.addEventListener('resize',() => {
                if(this.isMountedReportFlag){
                    const $div = document.getElementById('make_report');
                    const $canvas = document.getElementById('make_report_canvas');
                    this.boxCoordinate = {
                        top: $div.offsetTop + $canvas.offsetTop,
                        left: $div.offsetLeft + $canvas.offsetLeft,
                    };
                }
            },false);
        }
    }

    removeResizeCanvasListener(){
        if(window.removeEventListener){
            window.removeEventListener('resize',()=>{
                window.addEventListener = null;
            });
        }
    }

    initReportPage(){
        const {lang} = this.props;
        const {reportId} = this.props.params || {};
        if(reportId && reportId != 'new'){
            this.getReportTemplateData(reportId);
            return false;
        }
        let reportTemplate = webtopUtility.getLocalStorageItem('report_template');
        if(reportTemplate){
            try {
                reportTemplate = JSON.parse(reportTemplate);
            }catch (err){
                console.log(err);
            }
        }
        if(!reportTemplate){
            reportTemplate = {
                attributes: [{
                    label: lang.paperType,
                    name: 'paperType',
                    controlType: 'select',
                    valueSource: 'specified',
                    value: 'landscape',
                    controlChildren: [{
                        value: 'portrait',
                        name: lang.verticalDir
                    },{
                        value: 'landscape',
                        name: lang.horizontalDir
                    }]
                },{
                    label: lang.zoomRate,
                    name: 'zoom',
                    controlType: 'slider',
                    controlProps: {
                        min: 0.5,
                        max: 2,
                        step: 0.1,
                        included: false
                    },
                    editableInViewMode: true,
                    valueSource: 'specified',
                    value: 1
                }],
                pages: [{
                    id: uuid.v1(),
                    attributes: [],
                    components: []
                }]
            };
        }
        const {attributes,pages} = reportTemplate || {};
        this.setState({
            currentReport: pages || [],
            reportFormItems: attributes,
            pageComponents: pages[0] ? pages[0].components : [],
            currentPageId: pages[0] ? pages[0].id : uuid.v1(),
            pageFormItems: pages[0] ? pages[0].attributes : [],
        });
    }

    handleDeleteCurrentComponent(e){
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        const {pageComponents,currentComponentId} = this.state;
        if(pageComponents && currentComponentId){
            const components = [].concat(pageComponents);
            components.forEach((item,index) => {
                if(item.id == currentComponentId){
                    components.splice(index,1);
                }
            });
            this.setState({
                pageComponents: components,
                rightClickSet: null
            });
        }
    }

    handleParamsSetTabChange(key){
        this.setState({
            paramsSetTabKey: key
        });
    }

    handleReportFormParamsChange(formItems){
        this.setState({
            reportFormItems: formItems
        });
    }

    handlePageFormParamsChange(formItems){
        this.setState({
            pageFormItems: formItems
        });
    }

    handleChangeCurrentReport(report,page){
        const {id,components,attributes} = page || {};
        this.setState({
            currentReport: report,
            pageComponents: components,
            pageFormItems: attributes,
            currentPageId: id
        },() => {
            webtopUtility.setLocalStorageItem('report_template',JSON.stringify(report));
        });
    }

    handleComponentFormParamsChange(formItems){
        const {currentComponentId,pageComponents} = this.state;
        if(formItems){
            let newList = pageComponents ? [].concat(pageComponents) : [];
            let style = {};
            newList.forEach((item,index) => {
                if(item.id == currentComponentId){
                    newList[index] = Object.assign({},item,{attributes: formItems});
                }
            });
            formItems.forEach(formItem => {
                if(formItem.name == 'top'){
                    style.top = formItem.value;
                }else if(formItem.name == 'left'){
                    style.left = formItem.value;
                }else if(formItem.name == 'width'){
                    style.width = formItem.value;
                }else if(formItem.name == 'height'){
                    style.height = formItem.value;
                }else if(formItem.name == 'beginX'){
                    style.beginX = formItem.value;
                }else if(formItem.name == 'beginY'){
                    style.beginY = formItem.value;
                }else if(formItem.name == 'endX'){
                    style.endX = formItem.value;
                }else if(formItem.name == 'endY'){
                    style.endY = formItem.value;
                }
            });
            this.setState({
                pageComponents: newList,
                currentComponentStyle: style
            });
        }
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

    handleListenDataSourceChange(dataSource){
        this.setState({
            pageDataSource: dataSource
        });
    }

    handleListenZoomComponent(e,type,style){
        this.zoomComponentType = type;
        this.zoomComponentXY = {
            zoomX: e.pageX,
            zoomY: e.pageY,
        };
        this.setState({
            currentComponentStyle: style
        });
        return true;
    }

    handleListenTextChange(item,index){
        const {pageComponents} = this.state;
        const newList = [].concat(pageComponents);
        newList[index] = item;
        const currentState = {
            pageComponents: newList
        };
        this.setState(currentState);
    }

    handleSelectComponent(e,item,index){
        e = e || window.event;
        const {currentComponentId,rightClickSet,initZoomComponent} = this.state;
        this.isComponentMove = true;
        if(e.button === 2){
            if(rightClickSet){
                this.setState({
                    currentComponentId: item.id,
                    rightClickSet: null
                });
            }else{
                const {top,left} = this.boxCoordinate;
                this.setState({
                    currentComponentId: item.id,
                    rightClickSet: {
                        top: e.pageY - top,
                        left: e.pageX - left,
                        display: 'block'
                    }
                });
            }
            return false;
        }
        this.initComponentMoveXY = {
            x: e.pageX,
            y: e.pageY
        };
        if(index || index === 0){
            const {attributes} = item || [];
            if(attributes && attributes.length){
                let left = 0,top = 0,beginX = 0,beginY = 0,endX = 0,endY = 0;
                attributes.forEach(attribute => {
                    if(attribute.name == 'top'){
                        top = attribute.value;
                    }else if(attribute.name == 'left'){
                        left = attribute.value;
                    }else if(attribute.name == 'beginX'){
                        beginX = attribute.value;
                    }else if(attribute.name == 'beginY'){
                        beginY = attribute.value;
                    }else if(attribute.name == 'endX'){
                        endX = attribute.value;
                    }else if(attribute.name == 'endY'){
                        endY = attribute.value;
                    }
                });
                this.curentComponentXY = {
                    x: left || 0,
                    y: top || 0,
                    beginX: beginX || 0,
                    beginY: beginY || 0,
                    endX: endX || 0,
                    endY: endY || 0,
                };
            }
        }
        const currentState = {
            currentComponentId: item.id,
            paramsSetTabKey: 'component',
            initZoomComponent: true,
        };
        if(currentComponentId != item.id){
            currentState.ReportParamsSetBox = Form.create()(ReportParamsSetBox);
        }
        this.setState(currentState);
    }

    /*---------------------------------- drag or drop start ---------------------------------*/
    handleListenDragOver(ev){
        ev = ev || window.event;
        ev.preventDefault();
        if(this.isEndDragFlag){
            return;
        }
        const {x,y} = this.dragOrDropInitXY || {};
        if(x === ev.pageX && y === ev.pageY){
            return;
        }
        this.dragOrDropInitXY = {
            x: ev.pageX,
            y: ev.pageY
        };
        return true;
    }

    handleDragEnd(){
        this.isEndDragFlag = true;
    }
    /*---------------------------------- drag or drop end ---------------------------------*/

    /*---------------------------------- move start ---------------------------------*/
    handleListenMouseDown(e){
        e = e || window.event;
        const {rightClickSet} = this.state;
        if(rightClickSet){
            const updateState = {
                initZoomComponent: true,
                rightClickSet: null
            };
            if(!this.isComponentMove && !this.zoomComponentType){
                updateState.initZoomComponent = false;
            }
            this.setState(updateState);
        }else{
            if(!this.isComponentMove && !this.zoomComponentType){
                this.setState({
                    initZoomComponent: false
                });
            }
        }
        return false;
    }

    handleListenMouseMove(e){
        e = e || window.event;
        e.preventDefault();
        if(e.button === 2){
            return false;
        }
        if(this.zoomComponentType){
            this.listenComponentZoom(e);
        }
        if(this.isComponentMove){
            this.changeCurrentComponent(e);
        }
        return true;
    }

    handleListenMouseUp(e){
        e = e || window.event;
        e.preventDefault();
        this.isComponentMove = false;
        this.initComponentMoveXY = null;
        this.curentComponentXY = null;
        this.dragOrDropInitXY = null;
        this.zoomComponentType = null;
        this.zoomComponentXY = null;
        return false;
    }

    handleListenCanvasContextMenu(e){
        e = e || window.event;
        const {currentComponentId} = this.state;
        if(e.button === 2){
            if(currentComponentId){
                e.preventDefault();
                return false;
            }
        }
    }
    /*---------------------------------- move end ---------------------------------*/

    /*---------------------------------- zoom component setting start ---------------------------------*/
    listenComponentZoom(e){
        const {pageComponents,currentComponentId} = this.state;
        const {zoomX,zoomY} = this.zoomComponentXY || {};
        const zoomType = this.zoomComponentType;
        if(!zoomType || !currentComponentId){
            return;
        }
        const changeStyle = this.getZoomComponentValue({
            zoomX: e.pageX - zoomX,
            zoomY: e.pageY - zoomY
        });
        if(pageComponents && currentComponentId){
            const list = [].concat(pageComponents);
            const {top,left,width,height,beginX,beginY,endX,endY} = changeStyle || {};
            list.forEach(item => {
                if(item.id == currentComponentId){
                    const attributes = item.attributes ? [].concat(item.attributes) : item.attributes;
                    attributes && attributes.forEach(attr => {
                        switch (attr.name){
                            case 'top':
                                if(top !== undefined){
                                    attr.value = top;
                                }
                                break;
                            case 'left':
                                if(left !== undefined){
                                    attr.value = left;
                                }
                                break;
                            case 'width':
                                if(width !== undefined && width > 0 && item.type != 'line'){
                                    attr.value = width;
                                }
                                break;
                            case 'height':
                                if(height !== undefined && height > 0 && item.type != 'line'){
                                    attr.value = height;
                                }
                                break;
                            case 'beginX':
                                if(beginX !== undefined && item.type == 'line'){
                                    attr.value = beginX;
                                }
                                break;
                            case 'beginY':
                                if(beginY !== undefined && item.type == 'line'){
                                    attr.value = beginY;
                                }
                                break;
                            case 'endX':
                                if(endX !== undefined && item.type == 'line'){
                                    attr.value = endX;
                                }
                                break;
                            case 'endY':
                                if(endY !== undefined && item.type == 'line'){
                                    attr.value = endY;
                                }
                                break;
                        }
                    });
                    item.attributes = attributes;
                }
            });
            this.setState({
                pageComponents: list
            });
        }
    }

    getZoomComponentValue(zoomXY){
        const {currentComponentStyle} = this.state;
        const newStyle = currentComponentStyle ? Object.assign({},currentComponentStyle) : {};
        const {top,left,width,height,beginX,beginY,endX,endY} = newStyle || {};
        const type = this.zoomComponentType;
        const {zoomX = 0,zoomY = 0} = zoomXY || {};
        switch (type){
            case 'nw':
                newStyle.top = top + zoomY;
                newStyle.left = left + zoomX;
                newStyle.width = width - zoomX;
                newStyle.height = height - zoomY;
                break;
            case 'n':
                newStyle.top = top + zoomY;
                newStyle.height = height - zoomY;
                break;
            case 'ne':
                newStyle.top = top + zoomY;
                newStyle.width = width + zoomX;
                newStyle.height = height - zoomY;
                break;
            case 'w':
                newStyle.left = left + zoomX;
                newStyle.width = width - zoomX;
                break;
            case 'e':
                newStyle.width = width + zoomX;
                break;
            case 'sw':
                newStyle.left = left + zoomX;
                newStyle.width = width - zoomX;
                newStyle.height = height + zoomY;
                break;
            case 's':
                newStyle.height = height + zoomY;
                break;
            case 'se':
                newStyle.width = width + zoomX;
                newStyle.height = height + zoomY;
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
    handleSetReport(component){
        if(!component){
            return null;
        }
        const {pageComponents} = this.state;
        this.isEndDragFlag = false;
        let reportComponents = [],len = 0;
        if(pageComponents){
            len = pageComponents.length;
            reportComponents = [].concat(pageComponents);
        }
        const {x = 0,y = 0} = this.dragOrDropInitXY || {};
        const {top = 0,left = 0} = this.boxCoordinate || {};
        const attributes = component.attributes ? [].concat(component.attributes) : component.attributes;
        attributes && attributes.forEach(item => {
            if(component.type == 'line'){
                if(item.name == 'beginX'){
                    item.value = x ? x - left : 0;
                }else if(item.name == 'beginY'){
                    item.value = y ? y - top : 0;
                }else if(item.name == 'endX'){
                    item.value = x ? x - left + 20 : 0;
                }else if(item.name == 'endY'){
                    item.value = y ? y - top : 0;
                }
            }else{
                if(item.name == 'top'){
                    item.value = y ? y - top : 0;
                }else if(item.name == 'left'){
                    item.value = x ? x - left : 0;
                }
            }
        });
        component.attributes = attributes;
        reportComponents.push(component);
        this.setState({
            pageComponents: reportComponents,
            currentComponentId: component.id,
            paramsSetTabKey: 'component',
            initZoomComponent: true
        });
    }
    /*---------------------------------- init component end ---------------------------------*/

    /*---------------------------------- move component setting start ---------------------------------*/
    changeCurrentComponent(e){
        const initXY = this.initComponentMoveXY;
        let xValue = e.pageX,yValue = e.pageY;
        if(initXY){
            xValue = e.pageX - initXY.x;
            yValue = e.pageY - initXY.y;
        }
        if((xValue || xValue === 0) && (yValue || yValue === 0)){
            const {pageComponents,currentComponentId} = this.state;
            const xy = this.curentComponentXY;
            const {x,y,beginX,beginY,endX,endY} = xy || {};
            if(pageComponents && currentComponentId){
                const list = [].concat(pageComponents);
                list && list.forEach(component => {
                    if(component.id == currentComponentId){
                        const attributes = component.attributes ? [].concat(component.attributes) : component.attributes;
                        attributes && attributes.forEach(item => {
                            if(component.type == 'line'){
                                if(item.name == 'beginY'){
                                    item.value = beginY ? beginY + yValue : yValue;
                                }else if(item.name == 'beginX'){
                                    item.value = beginX ? beginX + xValue : xValue;
                                }else if(item.name == 'endX'){
                                    item.value = endX ? endX + xValue : xValue;
                                }else if(item.name == 'endY'){
                                    item.value = endY ? endY + yValue : yValue;
                                }
                            }else{
                                if(item.name == 'top'){
                                    item.value = y ? y + yValue : yValue;
                                }else if(item.name == 'left'){
                                    item.value = x ? x + xValue : xValue;
                                }
                            }
                        });
                        component.attributes = attributes;
                    }
                });
                this.setState({
                    pageComponents: list
                });
            }
        }
    }
    /*---------------------------------- move component setting end ---------------------------------*/

    /*---------------------------------- get report start ---------------------------------*/
    getReportTemplateData(reportId){
        const {setError} = this.props;
        reportApi.getReportById(reportId).then(({response,body}) => {
            if(this.isMountedReportFlag){
                const {detail,name} = body.report || {};
                const {pages,attributes,dataSources} = detail || {};
                let reports = [],page = [],id = null,pageAttributes = {};
                if(pages && pages.length){
                    reports = pages;
                    page = pages[0].components;
                    id = pages[0].id;
                    pageAttributes = pages[0].attributes;
                }
                this.setState({
                    currentPageInfo: {total: reports.length || 1,pageNum:1},
                    currentReportName: name,
                    currentReport: reports,
                    pageComponents: page,
                    reportFormItems: attributes,
                    pageFormItems: pageAttributes,
                    dataSourceConfigs: dataSources,
                    currentPageId: id
                });
            }
        }).catch(err => {
            if(this.isMountedReportFlag){
                setError && setError(err);
            }
        });
    }
    /*---------------------------------- get report end ---------------------------------*/
}

MakeReportPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: MakeReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});