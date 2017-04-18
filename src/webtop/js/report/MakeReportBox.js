/**
 * Created by benyue.liu on 2017/4/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import MakeReportToolBox from './MakeReportToolBox';
import ReportParamsSetBox from './ReportParamsSetBox';
import ZoomComponent from './ZoomComponent';
import ImageControl from './image/ImageControl';
import ControlChartControl from './controlChart/ControlChartControl';
import HistogramChartControl from './histogramChart/HistogramChartControl';

class MakeReportBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentReport: [],
            currentComponent: null,
            currentComponentFormConfig: null,
            currentComponentIndex: null,
            currentComponentStyle: null,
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
        const {currentReport,currentComponent,currentComponentFormConfig} = this.state;
        const {config,id} = currentComponent || {};
        const reportItems = [];
        currentReport && currentReport.forEach((item,index) => {
            if(id === item.id){
                reportItems.push(<ZoomComponent style={item.style} key={index}
                                                onZoom={this.handleListenZoomComponent.bind(this)}/>);
            }
            if(item.type == 'controlChart'){
                reportItems.push(<ControlChartControl params={item.config} style={item.style}
                                             key={item.id} onSure={(config) => this.handleSureComponent(config,item,index)}/>);
            }else if(item.type == 'histogramChart'){
                reportItems.push(<HistogramChartControl params={item.config} style={item.style}
                                                        key={item.id} onSure={(config) => this.handleSureComponent(config,item,index)}/>);
            }else if(item.type == 'picture'){
                const {imgData = ''} = item.config || {};
                reportItems.push(<ImageControl style={item.style} imgData={imgData}
                                             key={item.id} onSet={(config) => this.handleSureComponent(config,item,index)}/>);
            }
        });
        return (
            <div className="v-make-report-page">
                <MakeReportToolBox onSet={this.handleSetReport.bind(this)}/>
                <div id="make_report" className="v-make-report-content" onMouseDown={this.handleListenMouseDown.bind(this)}
                     onMouseMove={this.handleListenMouseMove.bind(this)} onMouseUp={this.handleListenMouseUp.bind(this)}
                     onDragOver={this.handleListenDragOver.bind(this)} onDrop={this.handleDragEnd.bind(this)}>
                    {reportItems}
                </div>
                <ReportParamsSetBox formConfig={currentComponentFormConfig} formValues={config}/>
            </div>
        )
    }

    componentDidMount(){
        const $div = document.getElementById('make_report');
        this.boxCoordinate = {
            top: $div.offsetTop,
            left: $div.offsetLeft,
        };
    }

    handleListenZoomComponent(type,style){
        this.zoomComponentType = type;
        this.setState({
            currentComponentStyle: style
        });
    }

    handleSureComponent(config,item,index){
        const {currentReport} = this.state;
        this.isComponentMove = true;
        if(index || index === 0){
            if(currentReport && currentReport[index]){
                const style = currentReport[index].style;
                style && (this.curentComponentXY = {
                    x: style.left || 0,
                    y: style.top || 0
                });
            }
        }
        this.setState({
            currentComponent: item,
            currentComponentIndex: index,
            currentComponentFormConfig: config
        });
    }

    // handleShowOrHideZoomComponent(){
    //     this.setState({
    //         currentComponentId: null,
    //         currentComponentIndex: null,
    //         currentComponentStyle: null
    //     });
    // }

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
        e.preventDefault();
        if(this.zoomComponentType){
            this.zoomComponentXY = {
                zoomX: e.pageX,
                zoomY: e.pageY,
            };
        }
        if(this.isComponentMove){
            this.initComponentMoveXY = {
                x: e.pageX,
                y: e.pageY
            };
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
        const {currentReport,currentComponent,currentComponentIndex} = this.state;
        const {id} = currentComponent || {};
        const {zoomX,zoomY} = this.zoomComponentXY || {};
        const type = this.zoomComponentType;
        if(!type || !currentComponentIndex && currentComponentIndex !== 0){
            return;
        }
        if(currentReport && id){
            const list = [].concat(currentReport);
            const componentItem = list[currentComponentIndex];
            const style = componentItem.style || {};
            const changeStyle = this.getZoomComponentValue({
                zoomX: e.pageX - zoomX,
                zoomY: e.pageY - zoomY
            });
            if(changeStyle.height < 10){
                changeStyle.height = style.height;
            }
            if(changeStyle.width < 10){
                changeStyle.width = style.width;
            }
            componentItem.style = changeStyle;
            list[currentComponentIndex] = componentItem;
            this.setState({
                currentReport: list
            });
        }
    }

    getZoomComponentValue(zoomXY){
        const {currentComponentStyle} = this.state;
        const newStyle = currentComponentStyle ? Object.assign({},currentComponentStyle) : {};
        newStyle.position = 'absolute';
        const {top,left,width,height} = newStyle || {};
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
        }
        return newStyle;
    }
    /*---------------------------------- zoom component setting end ---------------------------------*/

    /*---------------------------------- init component start ---------------------------------*/
    handleSetReport(component){
        if(!component){
            return null;
        }
        const {currentReport} = this.state;
        this.isEndDragFlag = false;
        let reportComponents = [];
        if(currentReport){
            reportComponents = [].concat(currentReport);
        }
        const {x = 0,y = 0} = this.dragOrDropInitXY || {};
        const {top = 0,left = 0} = this.boxCoordinate || {};
        const {style} = component || {};
        const {width,height} = style || {};
        component.style = {
            position: 'absolute',
            top: y ? y - top : 0,
            left: x ? x - left : 0,
            width: width,
            height: height
        };
        reportComponents.push(component);
        this.setState({
            currentReport: reportComponents,
            currentComponent: component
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
            const {currentReport,currentComponent,currentComponentIndex} = this.state;
            const {id} = currentComponent || {};
            const xy = this.curentComponentXY;
            const {x,y} = xy || {};
            if(!currentComponentIndex && currentComponentIndex !== 0){
                return;
            }
            if(currentReport && id){
                const list = [].concat(currentReport);
                const componentItem = list[currentComponentIndex];
                const style = componentItem.style || {};
                style.position = 'absolute';
                style.top = y ? y + yValue : yValue;
                style.left = x ? x + xValue : xValue;
                componentItem.style = style;
                list[currentComponentIndex] = componentItem;
                this.setState({
                    currentReport: list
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