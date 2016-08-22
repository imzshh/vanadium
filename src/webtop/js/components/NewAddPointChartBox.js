/**
 * Created by benyue.liu on 2016/8/17.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message} from 'antd';

import SelectPointsForm from '../components/SelectPointsForm';
import NewAddImgBox from '../components/NewAddImgBox';
import NewAddChartBox from '../components/NewAddChartBox';
import NewAddNoteBox from '../components/NewAddNoteBox';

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
            lineEditDivIndex: undefined,
            svgWidth: null,
            imgEditCoordinate: null,
            noteEditCoordinate: null,
            svgHeight: null,
            points: []
        }
    }

    render(){
        const {lang,partId} = this.props;
        const {pointsVisible,addImgCount,addLineCount,points,lineCoordinate,svgWidth,svgHeight,lineZIndex,lineIndex,
                addNoteCount,noteEditCoordinate,imgEditCoordinate} = this.state;
        let addImgHtml = [],addChartHtml = [],addLineHtml = [],addNoteHtml = [],lineEditDragHtml = [];
        if(addImgCount){
            for(let i = 0;i < addImgCount; i++){
                let imgHtml = <NewAddImgBox key={i} isDrag={!addLineCount} editCoordinate={imgEditCoordinate} onClick={this.handleImgShowMovePoint.bind(this)}
                                            onEditImg={this.handleEditImgCoordinateByMovePoint.bind(this)}/>;
                addImgHtml.push(imgHtml);
            }
        }
        if(addNoteCount){
            for(let n = 0;n < addNoteCount; n++){
                let noteHtml = <NewAddNoteBox key={n} isDrag={!addLineCount} editCoordinate={noteEditCoordinate} onClick={this.handleNoteShowMovePoint.bind(this)}
                                            onEditNote={this.handleEditNoteCoordinateByMovePoint.bind(this)}/>;
                addNoteHtml.push(noteHtml);
            }
        }
        if(points && points.length){
            points.forEach(point => {
                addChartHtml.push(<NewAddChartBox key={point.key} isDrag={!addLineCount}/>);
            });
        }
        if(lineCoordinate && lineCoordinate.length){
            lineCoordinate.forEach((item,index) => {
                if(item.endX || item.endY){
                    let lineHtml = <line key={index} x1={item.beginX} y1={item.beginY} x2={item.endX} y2={item.endY} style={{stroke:'rgb(0,0,0)',strokeWidth:3,position: 'relative',zIndex: lineZIndex}}
                                        onClick={this.handleLineClick.bind(this,index)}/>;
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
                    </div>
                    <SelectPointsForm pointsVisible={pointsVisible} lang={lang} onDisplay={this.handleShowOrHideDimensionModal.bind(this)} partId={partId}
                                      onSelect={this.handleSelectedDimensions.bind(this)} />
                </div>
                <div className="v-pointchart-content-chart" onDragOver={this.handleDragOver.bind(this)} onMouseDown={this.handleSvgMouseDownClick.bind(this)}
                     onMouseMove={this.handleSvgMouseMoveClick.bind(this)} onMouseUp={this.handleSvgMouseUpClick.bind(this)}>
                    {addImgHtml}
                    {addNoteHtml}
                    {addChartHtml}
                    {lineEditDragHtml}
                    <svg width={svgWidth} height={svgHeight}>
                        {addLineHtml}
                    </svg>
                </div>
            </div>
        )
    }

    componentDidMount(){
        const width = document.body.clientWidth - 222;
        const height = document.body.clientHeight - 170;
        this.setState({
            svgWidth: width + 'px',
            svgHeight: height + 'px'
        });
    }

    handleEditImgCoordinateByMovePoint(){
        this.editImgFlag = true;
    }

    handleEditNoteCoordinateByMovePoint(){
        this.editNoteFlag = true;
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
        let lineEditPoints = [];
        if(line.beginX || line.beginY){
            const firstDivStyle = {
                position: 'absolute',
                width: '6px',
                height: '6px',
                cursor: 'move',
                backgroundColor: 'red',
                border: '1px solid #666666'
            };
            if(line.beginX < line.endX){
                firstDivStyle.left = line.beginX - 5;
            }else{
                firstDivStyle.left = line.beginX;
            }
            if(line.beginY < line.endY){
                firstDivStyle.top = line.beginY - 5;
            }else{
                firstDivStyle.top = line.beginY;
            }
            let lineEditDragDiv = <div draggable='true' key={1} style={firstDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this,index,1)}></div>;
            lineEditPoints.push(lineEditDragDiv);
        }
        if(line.endX || line.endY){
            const secondDivStyle = {
                position: 'absolute',
                width: '6px',
                height: '6px',
                cursor: 'move',
                backgroundColor: 'red',
                border: '1px solid #666666'
            };
            if(line.beginX < line.endX){
                secondDivStyle.left = line.endX;
            }else{
                secondDivStyle.left = line.endX - 5;
            }
            if(line.beginY < line.endY){
                secondDivStyle.top = line.endY;
            }else{
                secondDivStyle.top = line.endY - 5;
            }
            let lineEditDragDiv = <div draggable='true' key={2} style={secondDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this,index,2)}></div>;
            lineEditPoints.push(lineEditDragDiv);
        }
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
        this.setState({
            points: keys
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