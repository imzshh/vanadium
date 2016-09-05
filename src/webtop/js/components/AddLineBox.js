/**
 * Created by benyue.liu on 2016/9/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Icon,Input,message} from 'antd';

class AddLineBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            lineStyle: {
                beginX: 0,
                beginY: 0,
                endX: 0,
                endY: 0
            },
            isEditLine: false,
            lineEditDivIndex: null
        };
    }

    render(){
        const {zIndex} = this.props;
        const {lineStyle,isEditLine} = this.state;
        if(!lineStyle.endX || !lineStyle.endY){
            return null;
        }
        const newLineStyle = {
            position: 'relative',
            zIndex: zIndex,
            cursor: 'hand',
            stroke:'rgb(0,0,0)',
            strokeWidth: 3
        };
        const itemWidth = Math.abs(lineStyle.endX - lineStyle.beginX);
        const itemHeight = Math.abs(lineStyle.endY - lineStyle.beginY);
        const svgTop = lineStyle.endY > lineStyle.beginY ? lineStyle.beginY : lineStyle.endY;
        const svgLeft = lineStyle.endX > lineStyle.beginX ? lineStyle.beginX : lineStyle.endX;
        const svgStyle = {
            position: 'absolute',
            top: svgTop,
            left: svgLeft
        };
        const x1 = lineStyle.beginX - svgLeft;
        const x2 = lineStyle.endX - svgLeft;
        const y1 = lineStyle.beginY - svgTop;
        const y2 = lineStyle.endY - svgTop;
        let lineEditDragHtml = [];
        if(isEditLine){
            lineEditDragHtml = this.trimLineEdit(lineStyle);
        }
        return (
            <div>
                <svg width={itemWidth + 'px'} height={itemHeight + 'px'} style={svgStyle}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} style={newLineStyle}
                          onClick={this.handleLineClick.bind(this)}/>
                </svg>
                {lineEditDragHtml}
            </div>
        )
    }

    componentWillMount(){
        this.initLineComponent(this.props);
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.data != this.props.data){
            this.initLineComponent(nextProps);
        }
        if(nextProps.editCoordinate != this.props.editCoordinate){
            this.trimEditImgLiCoordinate(nextProps);
        }
    }

    initLineComponent(nowProps){
        const {data} = nowProps;
        if(data){
            const lineStyle = {
                beginX: data.beginX,
                beginY: data.beginY,
                endX: data.endX,
                endY: data.endY
            };
            this.setState({
                lineStyle: lineStyle
            });
        }
    }

    handleLineClick(){
        const {onEditLine,index} = this.props;
        const {isEditLine,lineEditDivIndex} = this.state;
        if(onEditLine){
            onEditLine(index,false,lineEditDivIndex);
        }
        this.setState({
            isEditLine: !isEditLine
        });
    }

    handleLineEditMouseDown(pointIndex,e){
        e = e || window.event;
        e.stopPropagation();
        this.editLineFlag = true;
        const {onEditLine,index} = this.props;
        if(onEditLine){
            onEditLine(index,true,pointIndex);
        }
        this.setState({
            lineEditDivIndex: pointIndex
        })
    }

    handleDeleteNowLineModel(){
        const {index,onDelete} = this.props;
        if(onDelete){
            onDelete(index);
        }
    }

    trimEditImgLiCoordinate(nowProps){
        const {editCoordinate,onChange,index} = nowProps;
        const {lineEditDivIndex,lineStyle} = this.state;
        let movePointStyle = null;
        if(editCoordinate){
            if(lineEditDivIndex == 1){
                movePointStyle = {
                    beginX: editCoordinate.x,
                    beginY: editCoordinate.y,
                    endX: lineStyle.endX,
                    endY: lineStyle.endY
                }
            }else if(lineEditDivIndex == 2){
                movePointStyle = {
                    beginX: lineStyle.beginX,
                    beginY: lineStyle.beginY,
                    endX: editCoordinate.x,
                    endY: editCoordinate.y
                }
            }
        }
        if(movePointStyle){
            if(onChange){
                onChange(movePointStyle,index);
            }
        }
    }

    trimLineEdit(line){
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
            firstDivStyle.left = line.beginX - 3;
            firstDivStyle.top = line.beginY - 3;
            let lineEditDragDiv = <div key={1} style={firstDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this,1)}></div>;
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
            secondDivStyle.left = line.endX - 3;
            secondDivStyle.top = line.endY - 3;
            let lineEditDragDiv = <div key={2} style={secondDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this,2)}></div>;
            lineEditPoints.push(lineEditDragDiv);
        }
        const xDiff = Math.abs(line.endX - line.beginX)/2 - 30;
        const deleteLineBtnStyle = {
            position: 'absolute',
            top: line.endY > line.beginY ? line.endY : line.beginY,
            left: line.endX > line.beginX ? line.beginX + xDiff : line.endX + xDiff
        };
        let deleteLineBtn = <div key={3} className="v-delete-line-btn" style={deleteLineBtnStyle} onClick={this.handleDeleteNowLineModel.bind(this)}><Icon type="cross"></Icon></div>;
        lineEditPoints.push(deleteLineBtn);
        return lineEditPoints;
    }
}

export default reduxUtility.connectComponent({
    component: AddLineBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});