/**
 * Created by benyue.liu on 2016/8/17.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Icon,Input,message} from 'antd';

import SelectPointsForm from '../components/SelectPointsForm';
import NewAddImgBox from '../components/NewAddImgBox';
import NewAddChartBox from '../components/NewAddChartBox';
import NewAddNoteBox from '../components/NewAddNoteBox';
import * as pointChartApi from '../apis/pointChartApi';

class NewAddPointChartBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointsVisible: false,
            addImgCount: 0,
            addNoteCount: 0,
            addLineCount: false,
            lineCoordinate: [],
            lineZIndex: -1,
            lineIndex: undefined,
            imgIndex: undefined,
            noteIndex: undefined,
            lineEditDivIndex: undefined,
            imgEditCoordinate: null,
            imgLayouts: [],
            noteEditCoordinate: null,
            noteLayouts: [],
            reportName: '',
            chartLayouts: [],
            points: []
        }
    }

    render(){
        const {lang,partId,data,isEdit} = this.props;
        const {pointsVisible,addImgCount,addLineCount,points,lineCoordinate,lineZIndex,lineIndex,
                addNoteCount,noteEditCoordinate,imgEditCoordinate,imgIndex,noteIndex,reportName} = this.state;
        let addImgHtml = [],addChartHtml = [],addLineHtml = [],addNoteHtml = [],lineEditDragHtml = [],components = null;
        if(isEdit){
            components = data;
        }
        if(addImgCount){
            for(let i = 0;i < addImgCount; i++){
                let imgCoordinate = null;
                if(imgIndex == i){
                    imgCoordinate = imgEditCoordinate;
                }
                let imgHtml = <NewAddImgBox key={i} index={i} isDrag={!addLineCount} editCoordinate={imgCoordinate} onClick={this.handleImgShowMovePoint.bind(this)}
                                            data={components} onEditImg={this.handleEditImgCoordinateByMovePoint.bind(this,i)} onChange={this.handleImgLayoutChange.bind(this)}
                                            onDelete={this.handleDeleteNowImgModel.bind(this)}/>;
                addImgHtml.push(imgHtml);
            }
        }
        if(addNoteCount){
            for(let n = 0;n < addNoteCount; n++){
                let noteCoordinate = null;
                if(noteIndex == n){
                    noteCoordinate = noteEditCoordinate;
                }
                let noteHtml = <NewAddNoteBox key={n} index={n} isDrag={!addLineCount} editCoordinate={noteCoordinate} onClick={this.handleNoteShowMovePoint.bind(this)}
                                              data={components} onEditNote={this.handleEditNoteCoordinateByMovePoint.bind(this,n)} onChange={this.handleNoteLayoutChange.bind(this)}
                                              onDelete={this.handleDeleteNowNoteModel.bind(this)}/>;
                addNoteHtml.push(noteHtml);
            }
        }
        if(points && points.length){
            points.forEach((point,index) => {
                const name = this.getDimensionObj(point);
                let chartHtml = <NewAddChartBox key={point} index={index} pointId={point} isDrag={!addLineCount} onChange={this.handleChartLayoutChange.bind(this)}
                                                name={name} data={components} onDelete={this.handleDeleteNowChartModel.bind(this)}/>;
                addChartHtml.push(chartHtml);
            });
        }
        if(lineCoordinate && lineCoordinate.length){
            const lineStyle = {
                position: 'relative',
                zIndex: lineZIndex,
                cursor: 'hand',
                stroke:'rgb(0,0,0)',
                strokeWidth: 3
            };
            lineCoordinate.forEach((item,index) => {
                if(item.endX || item.endY){
                    let itemWidth = Math.abs(item.endX - item.beginX);
                    let itemHeight = Math.abs(item.endY - item.beginY);
                    let svgTop = item.endY > item.beginY ? item.beginY : item.endY;
                    let svgLeft = item.endX > item.beginX ? item.beginX : item.endX;
                    let svgStyle = {
                        position: 'absolute',
                        top: svgTop,
                        left: svgLeft
                    };
                    let x1 = item.beginX - svgLeft;
                    let x2 = item.endX - svgLeft;
                    let y1 = item.beginY - svgTop;
                    let y2 = item.endY - svgTop;
                    let lineHtml = <svg key={index} width={itemWidth + 'px'} height={itemHeight + 'px'} style={svgStyle}>
                                        <line x1={x1} y1={y1} x2={x2} y2={y2} style={lineStyle}
                                            onClick={this.handleLineClick.bind(this,index)}/>
                                    </svg>;
                    addLineHtml.push(lineHtml);
                }
                if(lineIndex == index){
                    lineEditDragHtml = this.trimLineEdit(item,index);
                }
            });
        }
        return (
            <div>
                <div className='v-pointchart-content-top-tool'>
                    <div className='v-toolbar'>
                        <Button onClick={this.handleAddDimensionClick.bind(this)}>{lang.addPoints}</Button>
                        <Button onClick={this.handleAddImgClick.bind(this)}>{lang.addImg}</Button>
                        <Button onClick={this.handleAddLineClick.bind(this)}>{lang.addLine}</Button>
                        <Button onClick={this.handleAddNoteClick.bind(this)}>{lang.addNote}</Button>
                        <Button onClick={this.handleSavePointChartSettingClick.bind(this)}>{lang.save}</Button>
                    </div>
                    <ul className="v-report-name-ul">
                        <li>{lang.name}</li>
                        <li><Input value={reportName} onChange={this.handleReportNameChange.bind(this)}/></li>
                    </ul>
                    <SelectPointsForm pointsVisible={pointsVisible} lang={lang} onDisplay={this.handleShowOrHideDimensionModal.bind(this)} partId={partId}
                                      onSelectPoints={this.handleSelectedDimensions.bind(this)} />
                </div>
                <div className="v-pointchart-content-chart" onDragOver={this.handleDragOver.bind(this)} onMouseDown={this.handleSvgMouseDownClick.bind(this)}
                     onMouseMove={this.handleSvgMouseMoveClick.bind(this)} onMouseUp={this.handleSvgMouseUpClick.bind(this)}>
                    {addImgHtml}
                    {addNoteHtml}
                    {addChartHtml}
                    {lineEditDragHtml}
                    {addLineHtml}
                </div>
            </div>
        )
    }

    componentWillMount(){
        this.initEditOrAddPointChartBox(this.props);
    }

    componentWillReceiveProps(nextProps){
        let isUpdate = nextProps.isEdit != this.props.isEdit && nextProps.isEdit;
        if(isUpdate){
            this.initEditOrAddPointChartBox(nextProps);
        }
    }

    handleReportNameChange(e){
        this.setState({
            reportName: e.target.value
        });
    }

    getDimensionObj(id){
        const {dimensions} = this.props;
        let dimensionName = '';
        if(dimensions){
            dimensions.forEach(dimension => {
                if(dimension.get('id') == id){
                    dimensionName = dimension.get('code');
                }
            });
        }
        return dimensionName;
    }

    initEditOrAddPointChartBox(nowProps){
        const {data,isEdit,report} = nowProps;
        let addImgCount = 0, addNoteCount = 0,lineCoordinate = [], imgLayouts= [], noteLayouts = [], chartLayouts =[], points =[];
        if(data && isEdit){
            data.forEach(item => {
                if(item.componentType == 'PointStatusInfo'){
                    let styleObj = {
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height,
                        pointId: item.componentConfig.pointId,
                        statisticsParams: item.componentConfig.statisticsParams
                    };
                    points.push(styleObj.pointId);
                    chartLayouts.push(styleObj);
                }else if(item.componentType == 'PartPicture'){
                    const imgStyle = {
                        imageData: item.componentConfig.imageData,
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height
                    };
                    addImgCount++;
                    imgLayouts.push(imgStyle);
                }else if(item.componentType == 'Line'){
                    let lineData = item.componentConfig;
                    const lineStyle = {
                        beginX: lineData.beginX,
                        beginY: lineData.beginY,
                        endX: lineData.endX,
                        endY: lineData.endY
                    };
                    lineCoordinate.push(lineStyle);
                }else if(item.componentType == 'Note'){
                    const config = item.componentConfig;
                    const noteStyle = {
                        text: config.text,
                        fontSize: config.fontSize || 0,
                        fontStyle: config.fontStyle || 0,
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height,
                        r: config.r,
                        g: config.g,
                        b: config.b,
                        a: config.a
                    };
                    if(config.fontName){
                        noteStyle.fontName = config.fontName;
                    }
                    addNoteCount++;
                    noteLayouts.push(noteStyle);
                }
            });
            this.setState({
                points: points,
                reportName: report.name,
                lineZIndex: 1,
                noteLayouts: noteLayouts,
                imgLayouts: imgLayouts,
                chartLayouts: chartLayouts,
                addImgCount: addImgCount,
                lineCoordinate: lineCoordinate,
                addNoteCount: addNoteCount,
                lineIndex: undefined,
                imgIndex: undefined,
                noteIndex: undefined,
                lineEditDivIndex: undefined,
                addLineCount: false
            });
        }
    }

    handleSavePointChartSettingClick(){
        const {partId,isEdit,onChange,report,lang} = this.props;
        const {reportName} = this.state;
        if(partId){
            let components = this.trimWillSavePointChartData();
            let options = {
                category: "ProductStatusReport",
                detail: {components},
                name: reportName,
                targetId: partId,
                targetType: "part"
            };
            if(!isEdit){
                pointChartApi.addReports({report:options}).then(({request,body}) => {
                    if(onChange){
                        onChange();
                    }
                    message.success(lang.addSuccessfully);
                }).catch(err => {
                    this.props.setError(err);
                });
            }else{
                if(report){
                    options.id = report.id;
                    pointChartApi.editReports({report:options}).then(({request,body}) => {
                        if(onChange){
                            onChange();
                        }
                        message.success(lang.editSuccessfully);
                    }).catch(err => {
                        this.props.setError(err);
                    });
                }
            }
        }
    }

    trimWillSavePointChartData(){
        const {lineCoordinate,imgLayouts,noteLayouts,chartLayouts} = this.state;
        let lineLength = lineCoordinate.length,imgLength = imgLayouts.length,noteLength = noteLayouts.length,chartLength = chartLayouts.length,components = [];
        if(imgLayouts && imgLength){
            imgLayouts.forEach((img,imgIndex) => {
                let imgObj = {
                    componentConfig: {
                        imageData: img.imageData
                    },
                    componentType: "PartPicture",
                    id: imgIndex,
                    left: img.left,
                    top: img.top,
                    height: img.height,
                    width: img.width,
                    zIndex:0
                };
                components.push(imgObj);
            });
        }
        if(chartLayouts && chartLength){
            chartLayouts.forEach((chart,chartIndex) => {
                let chartObj = {
                    componentConfig: {
                        pointId: chart.pointId,
                        statisticsParams: chart.statisticsParams || []
                    },
                    componentType: "PointStatusInfo",
                    id: imgLength + chartIndex,
                    left: chart.left,
                    top: chart.top,
                    height: chart.height,
                    width: chart.width,
                    zIndex:0
                };
                components.push(chartObj);
            });
        }
        if(lineCoordinate && lineLength){
            lineCoordinate.forEach((line,lineIndex) => {
                const lineLeft = line.endX > line.beginX ? line.beginX - 10 : line.endX - 10;
                const lineTop = line.endY > line.beginY ? line.beginY - 10 : line.endY - 10;
                const lineWidth = Math.abs(line.endX - line.beginX) + 20;
                const lineHeight = Math.abs(line.endY - line.beginY) + 20;
                let lineObj = {
                    componentConfig: {
                        beginX: line.beginX,
                        beginY: line.beginY,
                        endX: line.endX,
                        endY: line.endY,
                        a: 1,
                        b: 0,
                        g: 0,
                        r: 0,
                        width: 2,
                        dashStyle: 0
                    },
                    componentType: "Line",
                    id: imgLength + chartLength + lineIndex,
                    left: lineLeft,
                    top: lineTop,
                    height: lineHeight,
                    width: lineWidth,
                    zIndex:0
                };
                components.push(lineObj);
            });
        }
        if(noteLayouts && noteLength){
            noteLayouts.forEach((note,noteIndex) => {
                let noteObj = {
                    componentConfig: {
                        a: note.a || 1,
                        b: note.b || 0,
                        fontFamily: note.fontFamily || 'normal',
                        fontSize: note.fontSize || 0,
                        fontStyle: note.fontStyle || 0,
                        g: note.g || 0,
                        r: note.r || 0,
                        text:note.text
                    },
                    componentType: "Note",
                    id: imgLength + chartLength + lineLength + noteIndex,
                    left: note.left,
                    top: note.top,
                    height: note.height,
                    width: note.width,
                    zIndex:0
                };
                components.push(noteObj);
            });
        }
        return components;
    }

    handleImgLayoutChange(layout,index){
        if(index || index === 0){
            const {imgLayouts} = this.state;
            let newList = [].concat(imgLayouts);
            newList[index] = layout;
            this.setState({
                imgLayouts: newList
            });
        }
    }

    handleEditImgCoordinateByMovePoint(index){
        this.editImgFlag = true;
        this.setState({
            imgIndex: index
        });
    }

    handleDeleteNowImgModel(index){
        const {imgLayouts,addImgCount} = this.state;
        let newList = [].concat(imgLayouts);
        newList.splice(index,1);
        this.setState({
            imgIndex: undefined,
            addImgCount: addImgCount - 1,
            imgLayouts: newList
        });
    }

    handleDeleteNowNoteModel(index){
        const {noteLayouts,addNoteCount} = this.state;
        let newList = [].concat(noteLayouts);
        newList.splice(index,1);
        this.setState({
            noteIndex: undefined,
            addNoteCount: addNoteCount - 1,
            noteLayouts: newList
        });
    }

    handleDeleteNowChartModel(index){
        const {points,chartLayouts} = this.state;
        let newPointsList = [].concat(points);
        let newChartList = [].concat(chartLayouts);
        newPointsList.splice(index,1);
        newChartList.splice(index,1);
        this.setState({
            noteIndex: undefined,
            points: newPointsList,
            chartLayouts: newChartList
        });
    }

    handleDeleteNowLineModel(index){
        const {lineCoordinate} = this.state;
        let newList = [].concat(lineCoordinate);
        newList.splice(index,1);
        this.setState({
            lineIndex: undefined,
            lineCoordinate: newList
        });
    }

    handleNoteLayoutChange(layout,index){
        if(index || index === 0){
            const {noteLayouts} = this.state;
            let newList = [].concat(noteLayouts);
            newList[index] = layout;
            this.setState({
                noteLayouts: newList
            });
        }
    }

    handleEditNoteCoordinateByMovePoint(index){
        this.editNoteFlag = true;
        this.setState({
            noteIndex: index
        });
    }

    handleImgShowMovePoint(isShowImgMovePoint){
        if(!isShowImgMovePoint){
            this.editImgFlag = false;
        }
    }

    handleNoteShowMovePoint(isShowNoteMovePoint){
        if(!isShowNoteMovePoint){
            this.editNoteFlag = false;
        }
    }

    handleChartLayoutChange(layout,index){
        if(index || index === 0){
            const {chartLayouts} = this.state;
            let newList = [].concat(chartLayouts);
            newList[index] = layout;
            this.setState({
                chartLayouts: newList
            });
        }
    }

    handleLineEditMouseDown(lineIndex,pointIndex,e){
        e = e || window.event;
        e.stopPropagation();
        this.editLineFlag = true;
        this.setState({
            addLineCount: true,
            lineEditDivIndex: pointIndex
        })
    }

    handleLineClick(index){
        const {lineIndex} = this.state;
        let editLineIndex = index;
        if(lineIndex == index){
            editLineIndex = undefined;
        }
        this.setState({
            lineIndex: editLineIndex
        });
    }

    handleSvgMouseDownClick(e){
        e = e || window.event;
        const {addLineCount,lineCoordinate} = this.state;
        let newLineCoordinate = [].concat(lineCoordinate);
        if(addLineCount) {
            this.drawLineFlag = true;
            let lineFrom = {
                beginX: e.pageX - 220,
                beginY: e.pageY - 165
            };
            newLineCoordinate.push(lineFrom);
            this.setState({
                lineCoordinate: newLineCoordinate,
                lineZIndex: 1
            });
        }
    }

    editDrawLine(point){
        const {lineCoordinate,lineIndex,lineEditDivIndex} = this.state;
        let lineList = [].concat(lineCoordinate);
        if(lineList && lineList.length){
            lineList.forEach((item,index) => {
                if(lineIndex == index){
                    if(lineEditDivIndex == 1){
                        item.beginX = point.left;
                        item.beginY = point.top;
                    }else if(lineEditDivIndex == 2){
                        item.endX = point.left;
                        item.endY = point.top;
                    }
                }
            });
        }
        this.setState({
            lineCoordinate: lineList
        });
    }

    handleSvgMouseMoveClick(e){
        e = e || window.event;
        if(this.editNoteFlag){
            this.setState({
                noteEditCoordinate: {
                    x: e.pageX,
                    y: e.pageY
                }
            });
        }
        if(this.editImgFlag){
            this.setState({
                imgEditCoordinate: {
                    x: e.pageX,
                    y: e.pageY
                }
            });
        }
        if(this.editLineFlag){
            let linePoint ={
                top: e.pageY - 165,
                left: e.pageX - 220
            };
            this.editDrawLine(linePoint);
        }
        if(this.drawLineFlag){
            const {lineCoordinate} = this.state;
            let newLineCoordinate = [].concat(lineCoordinate);
            let len = newLineCoordinate.length;
            newLineCoordinate[len-1].endX = e.pageX - 220;
            newLineCoordinate[len-1].endY = e.pageY - 165;
            this.setState({
                lineCoordinate: newLineCoordinate
            });
        }
    }

    trimLineEdit(line,index){
        const {lang} = this.props;
        let lineEditPoints = [];
        if(line.beginX || line.beginY){
            const firstDivStyle = {
                position: 'absolute',
                width: '6px',
                height: '6px',
                cursor: 'move',
                border: '1px solid #666666'
            };
            firstDivStyle.left = line.beginX - 3;
            firstDivStyle.top = line.beginY - 3;
            let lineEditDragDiv = <div draggable='true' key={1} style={firstDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this,index,1)}></div>;
            lineEditPoints.push(lineEditDragDiv);
        }
        if(line.endX || line.endY){
            const secondDivStyle = {
                position: 'absolute',
                width: '6px',
                height: '6px',
                cursor: 'move',
                border: '1px solid #666666'
            };
            secondDivStyle.left = line.endX - 3;
            secondDivStyle.top = line.endY - 3;
            let lineEditDragDiv = <div draggable='true' key={2} style={secondDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this,index,2)}></div>;
            lineEditPoints.push(lineEditDragDiv);
        }
        const xDiff = Math.abs(line.endX - line.beginX);
        const yDiff = Math.abs(line.endY - line.beginY) + 20;
        const deleteLineBtnStyle = {
            position: 'absolute',
            top: line.endY > line.beginY ? line.endY - yDiff : line.beginY - yDiff,
            left: line.endX > line.beginX ? line.beginX + xDiff : line.endX + xDiff
        };
        let deleteLineBtn = <div key={3} className="v-delete-line-btn" style={deleteLineBtnStyle} onClick={this.handleDeleteNowLineModel.bind(this,index)}><Icon type="cross"></Icon></div>;
        lineEditPoints.push(deleteLineBtn);
        return lineEditPoints;
    }

    handleSvgMouseUpClick(e){
        this.drawLineFlag = false;
        this.editImgFlag = false;
        this.editNoteFlag = false;
        this.editLineFlag = false;
        this.setState({
            addLineCount: false,
            lineZIndex: 1
        });
    }

    handleDragOver(e){
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleAddDimensionClick(){
        this.setState({
            pointsVisible: true
        });
    }

    handleAddImgClick(){
        const {addImgCount} = this.state;
        this.setState({
            addImgCount: addImgCount + 1
        });
    }

    handleAddLineClick(){
        const {lineCoordinate} = this.state;
        this.setState({
            lineIndex: lineCoordinate.length + 1,
            addLineCount: true
        });
    }

    handleAddNoteClick(){
        const {addNoteCount} = this.state;
        this.setState({
            addNoteCount: addNoteCount + 1,
        });
    }

    handleSelectedDimensions(keys){
        const {points} = this.state;
        const newPoints = [].concat(points);
        keys.forEach(key => {
            if(newPoints.indexOf(key) == -1){
                newPoints.push(key);
            }
        });
        this.setState({
            points: newPoints
        });
    }

    handleShowOrHideDimensionModal(visible){
        this.setState({
            pointsVisible: visible
        });
    }
}

export default reduxUtility.connectComponent({
    component: NewAddPointChartBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});