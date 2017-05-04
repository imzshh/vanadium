/**
 * Created by benyue.liu on 2017/4/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {getFormConfig} from './reportFormConfigIndex';
import ControlChartControl from './controlChart/ControlChartControl';
import CIIChartControl from './ciiChart/CIIChartControl';
import CpOrPpChartControl from './cpOrPpChart/CpOrPpChartControl';
import DimensionChartControl from './dimensionChart/DimensionChartControl';
import HistogramChartControl from './histogramChart/HistogramChartControl';
import ImageControl from './image/ImageControl';
import LineControl from './line/LineControl';
import MakeReportToolBox from './MakeReportToolBox';
import NodeControl from './node/NodeControl';
import ParetoChartControl from './paretoChart/ParetoChartControl';
import QualificationRateChartControl from './qualificationRateChart/QualificationRateChartControl';
import ReportHeaderToolControl from './ReportHeaderToolControl';
import ReportParamsSetBox from './ReportParamsSetBox';
import SixSigmaChartControl from './sixSigmaChart/SixSigmaChartControl';
import TendencyChartControl from './tendencyChart/TendencyChartControl';
import TextControl from './text/TextControl';
import ZoomComponent from './ZoomComponent';
import {Form} from 'antd';
import uuid from 'node-uuid';
import base64 from 'base-64';
import * as reportApi from '../apis/reportApi';

class MakeReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentReport: [],
            currentReportName: '',
            currentComponent: null,
            currentComponentStyle: null,
            currentComponentIndex: null,
            initZoomComponent: false,
            pageComponent: [],
            currentPageId: null,
            ReportParamsSetBox: Form.create()(ReportParamsSetBox),
            reportValue: {
                startTime: '',
                endTime: '',
                paperType: 'a4',
                zoom: 1
            },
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
        const {currentReport,currentComponent,initZoomComponent,pageComponent,ReportParamsSetBox,currentPageId,
            reportValue,rightClickSet,currentReportName} = this.state;
        const {id} = currentComponent || {};
        const {zoom} = reportValue || {};
        let formValues = {};
        let formConfig = [];
        const reportItems = [];
        let componentList = pageComponent ? [].concat(pageComponent) : [];
        componentList.forEach((item,index) => {
            const {type} = item || {};
            let ComponentType = null;
            let zIndex = null;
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
                case 'dimensionChart':
                    ComponentType = DimensionChartControl;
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
                    break;
            }
            if(!ComponentType){
                return null;
            }
            if(id === item.id && initZoomComponent){
                zIndex = 5;
                formValues = item.config;
                formConfig = getFormConfig(lang,type);
                reportItems.push(<ZoomComponent key={index} current={item}
                                                onZoom={this.handleListenZoomComponent.bind(this)}/>);
            }
            reportItems.push(<ComponentType component={item} key={item.id} index={index} zIndex={zIndex}
                                            onInitSet={this.handleInitComponentSet.bind(this)}
                                                onSet={this.handleSureComponent.bind(this)}/>);
        });
        const reportParams = reportValue ? Object.assign({},params,reportValue) : params;
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-make-report-page">
                        <div className="v-make-report-tool">
                            <MakeReportToolBox onSet={this.handleSetReport.bind(this)}/>
                        </div>
                        <div className="v-report-header">
                            <ReportHeaderToolControl report={currentReport} page={pageComponent} pageId={currentPageId}
                                                     router={this.context.router} params={reportParams} name={currentReportName}
                                                     onChangeReport={this.handleChangeCurrentReport.bind(this)}/>
                        </div>
                        <div id="make_report" className="v-make-report-content">
                            <div id="make_report_canvas" className="v-report-canvas" style={{zoom: zoom || 1}}
                                 onMouseDown={this.handleListenMouseDown.bind(this)} onContextMenu={this.handleListenCanvasContextMenu.bind(this)}
                                 onMouseMove={this.handleListenMouseMove.bind(this)} onMouseUp={this.handleListenMouseUp.bind(this)}
                                 onDragOver={this.handleListenDragOver.bind(this)} onDrop={this.handleDragEnd.bind(this)}>
                                {reportItems}
                                <ul className="v-report-canvas-content-tools" style={rightClickSet}>
                                    <li onClick={this.handleDeleteCurrentComponent.bind(this)}>{lang.delete}</li>
                                </ul>
                            </div>
                        </div>
                        <div className="v-make-report-set">
                            <ReportParamsSetBox formConfig={formConfig} formValues={formValues} reportFormValue={reportValue}
                                                onReportChange={this.handleReportFormParamsChange.bind(this)}
                                                onChange={this.handleFormParamsChange.bind(this)}/>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedReportFlag = true;
        const $div = document.getElementById('make_report');
        const $canvas = document.getElementById('make_report_canvas');
        this.boxCoordinate = {
            top: $div.offsetTop + $canvas.offsetTop,
            left: $div.offsetLeft + $canvas.offsetLeft,
        };
        this.addResizeCanvasListener();
        this.initReportPage();
    }

    // shouldComponentUpdate(nextProps,nextState){
    //     const {currentReport} = this.state;
    // }

    componentWillUnmount(){
        this.isMountedReportFlag = false;
        this.removeResizeCanvasListener();
    }

    addResizeCanvasListener(){
        if(window.addEventListener){
            this.resizeCanvasListener = window.addEventListener('resize',() => {
                const $div = document.getElementById('make_report');
                const $canvas = document.getElementById('make_report_canvas');
                this.boxCoordinate = {
                    top: $div.offsetTop + $canvas.offsetTop,
                    left: $div.offsetLeft + $canvas.offsetLeft,
                };
            },false);
        }
    }

    removeResizeCanvasListener(){
        if(window.removeEventListener){
            window.removeEventListener('resize',()=>{
                this.resizeCanvasListener = null;
            });
        }
    }

    initReportPage(){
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
        if(!reportTemplate || !reportTemplate.length){
            reportTemplate = [{
                id: uuid.v1(),
                page: []
            }];
        }
        this.setState({
            currentReport: reportTemplate,
            pageComponent: reportTemplate[0].page,
            currentPageId: reportTemplate[0].id
        });
    }

    handleDeleteCurrentComponent(e){
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        const {pageComponent,currentComponent,currentComponentIndex} = this.state;
        if(currentComponent && (currentComponentIndex || currentComponentIndex === 0)){
            const components = [].concat(pageComponent);
            components.splice(currentComponentIndex,1);
            this.setState({
                pageComponent: components,
                rightClickSet: null
            });
        }
    }

    handleReportFormParamsChange(value){
        this.setState({
            reportValue: value
        });
    }

    handleChangeCurrentReport(report,pageObj){
        const {id,page} = pageObj || {};
        this.setState({
            currentReport: report,
            pageComponent: page,
            currentPageId: id
        },() => {
            webtopUtility.setLocalStorageItem('report_template',JSON.stringify(report));
        });
    }

    handleFormParamsChange(values){
        const {currentComponentIndex,pageComponent} = this.state;
        if(values){
            let newList = pageComponent ? [].concat(pageComponent) : [];
            let selectComponent = newList[currentComponentIndex];
            newList[currentComponentIndex] = Object.assign({}, selectComponent, {config: values});
            this.setState({
                pageComponent: newList,
                currentComponent: selectComponent,
                currentComponentStyle: values.style
            });
        }
    }

    handleListenZoomComponent(type,style){
        this.zoomComponentType = type;
        this.setState({
            currentComponentStyle: style
        });
    }

    handleInitComponentSet(item,index){
        const {pageComponent,currentComponent} = this.state;
        const {id} = currentComponent || {};
        const newList = [].concat(pageComponent);
        newList[index] = item;
        const currentState = {
            currentComponent: item,
            pageComponent: newList
        };
        if(id != item.id){
            currentState.ReportParamsSetBox = Form.create()(ReportParamsSetBox);
        }
        this.setState(currentState);
    }

    handleSureComponent(item,index){
        this.isComponentMove = true;
        const {currentComponent,pageComponent} = this.state;
        const {id} = currentComponent || {};
        if(index || index === 0){
            const {config} = item || {};
            if(config && config.style){
                this.curentComponentXY = {
                    x: config.style.left || 0,
                    y: config.style.top || 0
                };
            }
        }
        const newList = [].concat(pageComponent);
        newList[index] = item;
        const currentState = {
            currentComponent: item,
            pageComponent: newList,
            currentComponentIndex: index,
            initZoomComponent: true,
        };
        if(id != item.id){
            currentState.ReportParamsSetBox = Form.create()(ReportParamsSetBox);
        }
        this.setState(currentState);
    }

    /*---------------------------------- export report start ---------------------------------*/
    handleExportReport(){
        const {reportId} = this.props.params;
        const {reportValue} = this.state;
        const {startTime,endTime,paperType,zoom,orientation,margin} = reportValue || {};
        const options = {
            reportId: reportId,
            timeFrom: startTime,
            timeTo: endTime,
            format: paperType,
            zoom: zoom,
            orientation: orientation,
            margin: margin
        };
        const http = location.protocol;
        const host = location.host;
        let url = `/app/#/exportReports/report/${reportId}/options/${base64.encode(JSON.stringify(options))}`;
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
    /*---------------------------------- export report end ---------------------------------*/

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
        const {rightClickSet,initZoomComponent} = this.state;
        if(e.button === 2){
            if(rightClickSet || !this.isComponentMove){
                this.setState({
                    initZoomComponent: false,
                    rightClickSet: null
                });
            }
            return false;
        }
        if(this.zoomComponentType){
            this.zoomComponentXY = {
                zoomX: e.pageX,
                zoomY: e.pageY,
            };
            return true;
        }
        if(this.isComponentMove){
            this.initComponentMoveXY = {
                x: e.pageX,
                y: e.pageY
            };
            return true;
        }
        if(initZoomComponent){
            this.setState({
                initZoomComponent: false,
            });
        }
        return true;
    }

    handleListenMouseMove(e){
        e = e || window.event;
        e.preventDefault();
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
        if(e.button === 2 && this.state.currentComponent && this.isComponentMove){
            const {top,left} = this.boxCoordinate;
            this.setState({
                rightClickSet: {
                    top: e.pageY - top,
                    left: e.pageX - left,
                    display: 'block'
                }
            });
        }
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
        if(e.button === 2){
            e.preventDefault();
            return false;
        }
    }
    /*---------------------------------- move end ---------------------------------*/

    /*---------------------------------- zoom component setting start ---------------------------------*/
    listenComponentZoom(e){
        const {pageComponent,currentComponent,currentComponentIndex} = this.state;
        const {id,type} = currentComponent || {};
        const {zoomX,zoomY} = this.zoomComponentXY || {};
        const zoomType = this.zoomComponentType;
        if(!zoomType || (!currentComponentIndex && currentComponentIndex !== 0)){
            return;
        }
        if(pageComponent && id){
            const list = [].concat(pageComponent);
            const componentItem = list[currentComponentIndex];
            const style = (componentItem.config && componentItem.config.style) || {};
            const changeStyle = this.getZoomComponentValue({
                zoomX: e.pageX - zoomX,
                zoomY: e.pageY - zoomY
            });
            if(changeStyle.height < 10 && type != 'line'){
                changeStyle.height = style.height;
            }
            if(changeStyle.width < 10 && type != 'line'){
                changeStyle.width = style.width;
            }
            componentItem.config.style = changeStyle;
            list[currentComponentIndex] = componentItem;
            this.setState({
                pageComponent: list
            });
        }
    }

    getZoomComponentValue(zoomXY){
        const {currentComponentStyle} = this.state;
        const newStyle = currentComponentStyle ? Object.assign({},currentComponentStyle) : {};
        newStyle.position = 'absolute';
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
        const {pageComponent} = this.state;
        this.isEndDragFlag = false;
        let reportComponents = [],len = 0;
        if(pageComponent){
            len = pageComponent.length;
            reportComponents = [].concat(pageComponent);
        }
        const {x = 0,y = 0} = this.dragOrDropInitXY || {};
        const {top = 0,left = 0} = this.boxCoordinate || {};
        component.config = {
            style: {
                position: 'absolute',
                top: y ? y - top : 0,
                left: x ? x - left : 0
            }
        };
        if(component.type == 'line'){
            component.config.style.beginX = x ? x - left : 0;
            component.config.style.beginY = y ? y - top : 0;
            component.config.style.endX = x ? x - left + 20 : 0;
            component.config.style.endY = y ? y - top : 0;
        }
        reportComponents.push(component);
        this.setState({
            pageComponent: reportComponents,
            currentComponent: component,
            currentComponentIndex: len,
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
            const {pageComponent,currentComponent,currentComponentIndex} = this.state;
            const {id} = currentComponent || {};
            const xy = this.curentComponentXY;
            const {x,y} = xy || {};
            if(!currentComponentIndex && currentComponentIndex !== 0){
                return;
            }
            if(pageComponent && id){
                const list = [].concat(pageComponent);
                const componentItem = list[currentComponentIndex];
                const {config} = componentItem || {};
                const style = (config && config.style) || {};
                style.position = 'absolute';
                style.top = y ? y + yValue : yValue;
                style.left = x ? x + xValue : xValue;
                componentItem.config.style = style;
                list[currentComponentIndex] = componentItem;
                this.setState({
                    pageComponent: list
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
                let reports = [],page = [],id = null;
                if(detail && detail.length){
                    reports = detail;
                    page = detail[0].page;
                    id = detail[0].id;
                }
                this.setState({
                    currentReportName: name,
                    currentReport: reports,
                    pageComponent: page,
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