/**
 * Created by benyue.liu on 2016/8/17.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message} from 'antd';

import SelectPointsForm from '../components/SelectPointsForm';
import NewAddImgBox from '../components/NewAddImgBox';
import NewAddChartBox from '../components/NewAddChartBox';

class NewAddPointChartBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointsVisible: false,
            addImgCount: false,
            addLineCount: false,
            lineCoordinate: [],
            lineZIndex: -1,
            svgWidth: null,
            svgHeight: null,
            points: []
        }
    }

    render(){
        const {lang,partId} = this.props;
        const {pointsVisible,addImgCount,addLineCount,points,lineCoordinate,svgWidth,svgHeight,lineZIndex} = this.state;
        let addImgHtml = '',addChartHtml = [],addLineHtml = [];
        if(addImgCount){
            addImgHtml = <NewAddImgBox isDrag={!addLineCount}/>;
        }
        if(points && points.length){
            points.forEach(point => {
                addChartHtml.push(<NewAddChartBox key={point.key} isDrag={!addLineCount}/>);
            });
        }
        if(lineCoordinate && lineCoordinate.length){
            lineCoordinate.forEach((item,index) => {
                if(item.endX && item.endY){
                    let lineHtml = <line key={index} x1={item.beginX} y1={item.beginY} x2={item.endX} y2={item.endY} style={{stroke:'rgb(0,0,0)',strokeWidth:3,position: 'relative',zIndex: lineZIndex}}
                                        onClick={this.handleLineClick.bind(this,index)}/>;
                    addLineHtml.push(lineHtml);
                }
            });
        }
        const canvasStyle = {
            width: 'calc(100vw - 220px)',
            height: 'calc(100vh - 165px)'
        };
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
                    {addChartHtml}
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

    handleLineClick(){
        console.log(43423423423432);
    }

    handleSvgMouseDownClick(e){
        e = e || window.event;
        const {addLineCount,lineCoordinate} = this.state;
        let newLineCoordinate = [].concat(lineCoordinate);
        if(addLineCount) {
            this.drawLineFlag = true;
            let lineFrom = {
                beginX: e.pageX - 220,
                beginY: e.pageY - 165,
            };
            newLineCoordinate.push(lineFrom);
            this.setState({
                lineCoordinate: newLineCoordinate,
                lineZIndex: 1
            });
        }
    }

    handleSvgMouseMoveClick(e){
        e = e || window.event;
        if(this.drawLineFlag){
            const {lineCoordinate} = this.state;
            let newLineCoordinate = [].concat(lineCoordinate);
            let len = newLineCoordinate.length;
            newLineCoordinate[len-1].endX = e.pageX - 220;
            newLineCoordinate[len-1].endY = e.pageY - 165;
            this.setState({
                lineCoordinate: newLineCoordinate,
            });
        }
    }

    trimLineEdit(){
        const {lineCoordinate} = this.state;
        let lineEditPoints = [];
        if(lineCoordinate && lineCoordinate.length){
            lineCoordinate.forEach(line => {
                if(line.beginX || line.beginY){
                    lineEditPoints.push({left:line.beginX,top:line.beginY});
                }
                if(line.endX || line.endY){
                    lineEditPoints.push({left:line.endX,top:line.endY});
                }
            });
        }
        return lineEditPoints;
    }

    handleSvgMouseUpClick(e){
        this.drawLineFlag = false;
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
        this.setState({
            addImgCount: true
        });
    }

    handleAddLineClick(){
        this.setState({
            addLineCount: true
        });
    }

    handleAddNoteClick(){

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