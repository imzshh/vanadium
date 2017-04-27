/**
 * Created by benyue.liu on 2017/4/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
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

class MakeReportBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentReport: [],
            currentComponent: null,
            currentComponentStyle: null,
            currentComponentIndex: null,
            initZoomComponent: false,
            pageComponent: [],
            currentPageId: null,
            ReportParamsSetBox: Form.create()(ReportParamsSetBox)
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
        const {lang} = this.props;
        const {currentReport,currentComponent,initZoomComponent,pageComponent,ReportParamsSetBox,currentPageId} = this.state;
        const {id,type} = currentComponent || {};
        let formValues = {};
        let formConfig = getFormConfig(lang,type);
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
            if(id === item.id){
                zIndex = 5;
                formValues = item.config;
                initZoomComponent && reportItems.push(<ZoomComponent key={index} current={currentComponent}
                                                onZoom={this.handleListenZoomComponent.bind(this)}/>);
            }
            reportItems.push(<ComponentType component={item} key={item.id} index={index} zIndex={zIndex}
                                            onInitSet={this.handleInitComponentSet.bind(this)}
                                                onSet={this.handleSureComponent.bind(this)}/>);
        });
        return (
            <div className="v-make-report-page">
                <MakeReportToolBox onSet={this.handleSetReport.bind(this)}/>
                <ReportHeaderToolControl report={currentReport} page={pageComponent} pageId={currentPageId}
                                         onChangeReport={this.handleChangeCurrentReport.bind(this)}/>
                <div id="make_report" className="v-make-report-content" onMouseDown={this.handleListenMouseDown.bind(this)}
                     onMouseMove={this.handleListenMouseMove.bind(this)} onMouseUp={this.handleListenMouseUp.bind(this)}
                     onDragOver={this.handleListenDragOver.bind(this)} onDrop={this.handleDragEnd.bind(this)}>
                    {reportItems}
                </div>
                <ReportParamsSetBox formConfig={formConfig} formValues={formValues}
                                    onChange={this.handleFormParamsChange.bind(this)}/>
            </div>
        )
    }

    componentDidMount() {
        const $div = document.getElementById('make_report');
        this.boxCoordinate = {
            top: $div.offsetTop,
            left: $div.offsetLeft,
        };
        this.initReportPage();
    }

    initReportPage(){
        const {currentReport} = this.state;
        if(!currentReport || !currentReport.length){
            const pageObj = {
                id: uuid.v1(),
                page: []
            };
            const reportList = [pageObj];
            this.setState({
                currentReport: reportList,
                pageComponent: pageObj.page,
                currentPageId: pageObj.id
            });
        }
    }

    handleChangeCurrentReport(report,pageObj){
        const {id,page} = pageObj || {};
        this.setState({
            currentReport: report,
            pageComponent: page,
            currentPageId: id
        });
    }

    handleFormParamsChange(values){
        const {currentComponentIndex,pageComponent} = this.state;
        if(values){
            let newList = pageComponent ? [].concat(pageComponent) : [];
            let selectComponent = newList[currentComponentIndex];
            selectComponent && (selectComponent.config = values);
            newList[currentComponentIndex] = selectComponent;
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
        const {pageComponent} = this.state;
        const {config} = item || {};
        if(config && config.style){
            this.curentComponentXY = {
                x: config.style.left || 0,
                y: config.style.top || 0
            };
        }
        const newList = [].concat(pageComponent);
        newList[index] = item;
        this.setState({
            currentComponent: item,
            pageComponent: newList,
            ReportParamsSetBox: Form.create()(ReportParamsSetBox)
        });
    }

    handleSureComponent(item,index){
        this.isComponentMove = true;
        if(index || index === 0){
            const {config} = item || {};
            if(config && config.style){
                this.curentComponentXY = {
                    x: config.style.left || 0,
                    y: config.style.top || 0
                };
            }
        }
        const {pageComponent} = this.state;
        const newList = [].concat(pageComponent);
        newList[index] = item;
        this.setState({
            currentComponent: item,
            currentComponentIndex: index,
            pageComponent: newList,
            initZoomComponent: true,
            ReportParamsSetBox: Form.create()(ReportParamsSetBox)
        });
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
        if(this.state.currentComponent){
            this.setState({
                currentComponent: null,
                currentComponentStyle: null,
                currentComponentIndex: null,
                initZoomComponent: false,
            });
            this.initComponentMoveXY = null;
            this.isComponentMove = false;
            this.curentComponentXY = null;
            this.dragOrDropInitXY = null;
            this.zoomComponentType = null;
            this.zoomComponentXY = null;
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
        this.isComponentMove = false;
        this.initComponentMoveXY = null;
        this.curentComponentXY = null;
        this.zoomComponentType = null;
        this.zoomComponentXY = null;
        return false;
    }
    /*---------------------------------- move end ---------------------------------*/

    /*---------------------------------- zoom component setting start ---------------------------------*/
    listenComponentZoom(e){
        const {pageComponent,currentComponent,currentComponentIndex} = this.state;
        const {id} = currentComponent || {};
        const {zoomX,zoomY} = this.zoomComponentXY || {};
        const type = this.zoomComponentType;
        if(!type || !currentComponentIndex && currentComponentIndex !== 0){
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
            if(changeStyle.height < 10 && currentComponent.type != 'line'){
                changeStyle.height = style.height;
            }
            if(changeStyle.width < 10 && currentComponent.type != 'line'){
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
        reportComponents.push(component);
        this.setState({
            pageComponent: reportComponents,
            currentComponent: component,
            currentComponentIndex: len,
            initZoomComponent: false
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
}

export default reduxUtility.connectComponent({
    component: MakeReportBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});