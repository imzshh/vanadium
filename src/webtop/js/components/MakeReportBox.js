/**
 * Created by benyue.liu on 2017/4/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import MakeReportToolBox from './MakeReportToolBox';
import MakeReportSetBox from './MakeReportSetBox';
import ZoomComponent from './reportSetComponents/ZoomComponent';
import ImageBox from './reportSetComponents/ImageBox';
import EChartsBox from './EChartsBox';
import uuid from 'node-uuid'

class MakeReportBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentReport: [],
            currentComponent: null,
            currentComponentId: null,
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
        const {currentReport,currentComponentId,currentComponent} = this.state;
        const reportItems = [];
        currentReport && currentReport.forEach((item,index) => {
            if(currentComponentId === item.id){
                reportItems.push(<ZoomComponent style={item.style} key={index}
                                                onZoom={this.handleListenZoomComponent.bind(this)}/>);
            }
            if(item.type == 'histogram' || item.type == 'line'){
                reportItems.push(<EChartsBox data={item.details} style={item.style}
                                             key={item.id} onSure={() => this.handleSureComponent(item.id,index)}/>);
            }else if(item.type == 'picture'){
                const {imgData = ''} = item.details || {};
                reportItems.push(<ImageBox style={item.style} imgData={imgData}
                                             key={item.id} onSet={() => this.handleSureComponent(item.id,index)}/>);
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
                <MakeReportSetBox component={currentComponent}/>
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

    handleSureComponent(id,index){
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
            currentComponentId: id,
            currentComponentIndex: index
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
        const {currentReport,currentComponentId,currentComponentIndex} = this.state;
        const {zoomX,zoomY} = this.zoomComponentXY || {};
        const type = this.zoomComponentType;
        if(!type || !currentComponentIndex && currentComponentIndex !== 0){
            return;
        }
        if(currentReport && currentComponentId){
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
    handleSetReport(data){
        const {currentReport} = this.state;
        this.isEndDragFlag = false;
        let reportComponents = [];
        if(currentReport){
            reportComponents = [].concat(currentReport);
        }
        const {type,config,style} = data || {};
        const {x = 0,y = 0} = this.dragOrDropInitXY || {};
        const {top = 0,left = 0} = this.boxCoordinate || {};
        if(type == 'histogram'){
            const {width = 600,height = 200} = style || {};
            reportComponents.push({
                type: type,
                style: {
                    position: 'absolute',
                    top: y ? y - height/2 - top : 0,
                    left: x ? x - width/2 - left : 0,
                    width: width,
                    height: height
                },
                id: uuid.v1(),
                details: {
                    options: {
                        animation: false,
                        tooltip: {
                            trigger: 'axis'
                        },
                        grid: {
                            left: 50,
                            right: 0,
                            top: 5,
                            bottom: 5
                        },
                        xAxis: {
                            type: 'category',
                            show: false,
                            data: [1,2,3,4,5]
                        },
                        yAxis: {
                            type: 'value'
                        },
                        series: [{
                            name: '销量',
                            type: 'bar',
                            label: {
                                normal: {
                                    show: true,
                                    position: 'inside'
                                }
                            },
                            data: [20,9,18,31,12]
                        }]
                    }
                }
            });
        }else if(type == 'line'){
            reportComponents.push({
                type: type,
                style: {
                    position: 'absolute',
                    top: y ? y - 100 - top : 0,
                    left: x ? x - 300 - left : 0,
                    width: 600,
                    height: 200
                },
                id: uuid.v1(),
                details: {
                    options: {
                        animation: false,
                        tooltip: {
                            trigger: 'axis'
                        },
                        grid: {
                            left: 50,
                            right: 0,
                            top: 5,
                            bottom: 5
                        },
                        xAxis: {
                            type: 'category',
                            show: false,
                            data: [1,2,3,4,5]
                        },
                        yAxis: {
                            type: 'value'
                        },
                        series: [{
                            name: '销量',
                            type: 'line',
                            data: [20,9,18,31,12]
                        }]
                    }
                }
            });
        }else if(type == 'picture'){
            reportComponents.push({
                type: type,
                style: {
                    position: 'absolute',
                    top: y ? y - 100 - top : 0,
                    left: x ? x - 100 - left : 0,
                    width: 200,
                    height: 200
                },
                id: uuid.v1(),
                details: {
                    imageData: ''
                }
            });
        }
        this.setState({
            currentReport: reportComponents,
            currentComponent: data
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
            const {currentReport,currentComponentId,currentComponentIndex} = this.state;
            const xy = this.curentComponentXY;
            const {x,y} = xy || {};
            if(!currentComponentIndex && currentComponentIndex !== 0){
                return;
            }
            if(currentReport && currentComponentId){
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