/**
 * Created by benyue.liu on 2016/8/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message,Input} from 'antd';

class NewAddNoteBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            noteStyle: {
                top: 165,
                width: 180,
                height: 200,
                left: 220
            },
            initNoteStyle: {
                x: 0,
                y: 0
            },
            isShowNoteMovePoint: false,
            movePointIndex: null
        };
        this.isEditNoteDivFlag = false;
    }

    render(){
        const {lang,isDrag} = this.props;
        const {noteStyle,isShowNoteMovePoint} = this.state;
        let newStyle = this.trimDragDivStyle(noteStyle);
        let movePointsStyle = 'v-hide-div';
        if(isShowNoteMovePoint){
            movePointsStyle = 'v-move-edit-div-style';
        }
        const subDivStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            resize: 'none',
            backgroundColor: 'rgba(222,0,65,0.1)'
        };
        return (
            <div style={newStyle} onClick={this.handleNoteShowMovePoint.bind(this)}>
                <div draggable={isDrag} style={subDivStyle} onDragStart={this.handleNoteDragStart.bind(this)} onDragEnd={this.handleNoteDragEnd.bind(this)}>
                    <Input style={subDivStyle} type="textarea"/>
                </div>
                <ul className={movePointsStyle}>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,1)}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,2)}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,3)}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,4)}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,5)}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,6)}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,7)}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,8)}></li>
                </ul>
            </div>
        )
    }

    componentWillMount(){
        const {onChange,key} = this.props;
        if(onChange){
            const {noteStyle} = this.state;
            onChange(noteStyle,key);
        }
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.editCoordinate != this.props.editCoordinate && this.isEditNoteDivFlag){
            this.trimEditImgLiCoordinate(nextProps);
        }
    }

    handleNoteShowMovePoint(){
        const {isShowNoteMovePoint} = this.state;
        this.setState({
            isShowNoteMovePoint: !isShowNoteMovePoint
        });
        if(this.props.onClick){
            this.props.onClick(!isShowNoteMovePoint);
        }
    }

    handleEditNoteByLiMove(index,e){
        e = e || window.event;
        e.stopPropagation();
        this.isEditNoteDivFlag = true;
        if(this.props.onEditNote){
            this.props.onEditNote();
        }
        this.setState({
            movePointIndex: index
        });
    }

    handleNoteDragStart(e){
        this.isEditNoteDivFlag = false;
        e = e || window.event;
        const {noteStyle} = this.state;
        let oldPageX = noteStyle.left || 0;
        let oldPageY = noteStyle.top || 0;
        this.setState({
            initNoteStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX
            }
        });
        return false;
    }

    handleNoteDragEnd(e){
        e = e || window.event;
        const {initNoteStyle,noteStyle} = this.state;
        const moveToY = e.pageY - initNoteStyle.y + 8 > 165 ? e.pageY - initNoteStyle.y + 8 : noteStyle.top;
        const moveToX = e.pageX - initNoteStyle.x > 220 ? e.pageX - initNoteStyle.x : noteStyle.left;
        this.setState({
            noteStyle: {
                top: moveToY,
                left: moveToX,
                width: noteStyle.width,
                height: noteStyle.height
            }
        });
    }

    trimEditImgLiCoordinate(nowProps){
        const {editCoordinate,onChange,key} = nowProps;
        const {movePointIndex,noteStyle} = this.state;
        let movePointStyle = null;
        if(editCoordinate){
            let divWidth = editCoordinate.x - noteStyle.left;
            let divHeight = editCoordinate.y - noteStyle.top;
            if(movePointIndex == 1){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: editCoordinate.x,
                    width: noteStyle.width - divWidth,
                    height: noteStyle.height - divHeight
                }
            }else if(movePointIndex == 2){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: noteStyle.left,
                    width: noteStyle.width,
                    height: noteStyle.height - divHeight
                }
            }else if(movePointIndex == 3){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: noteStyle.left,
                    width: divWidth,
                    height: noteStyle.height - divHeight
                }
            }else if(movePointIndex == 4){
                movePointStyle = {
                    top: noteStyle.top,
                    left: editCoordinate.x,
                    width: noteStyle.width - divWidth,
                    height: noteStyle.height
                }
            }else if(movePointIndex == 5){
                movePointStyle = {
                    top: noteStyle.top,
                    left: noteStyle.left,
                    width: divWidth,
                    height: noteStyle.height
                }
            }else if(movePointIndex == 6){
                movePointStyle = {
                    top: noteStyle.top,
                    left: editCoordinate.x,
                    width: noteStyle.width - divWidth,
                    height: divHeight
                }
            }else if(movePointIndex == 7){
                movePointStyle = {
                    top: noteStyle.top,
                    left: noteStyle.left,
                    width: noteStyle.width,
                    height: divHeight
                }
            }else if(movePointIndex == 8){
                movePointStyle = {
                    top: noteStyle.top,
                    left: noteStyle.left,
                    width: divWidth,
                    height: divHeight
                }
            }
        }
        if(movePointStyle){
            this.setState({
                noteStyle: movePointStyle
            });
            if(onChange){
                onChange(movePointStyle,key);
            }
        }
    }

    trimDragDivStyle(style){
        const topValue = style.top - 165;
        const leftValue = style.left - 220;
        const widthValue = style.width;
        const heightValue = style.height;
        return {
            position: 'absolute',
            top: topValue + 'px',
            left: leftValue + 'px',
            width: widthValue + 'px',
            height: heightValue + 'px'
        };
    }
}

export default reduxUtility.connectComponent({
    component: NewAddNoteBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});