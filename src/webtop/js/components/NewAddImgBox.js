/**
 * Created by benyue.liu on 2016/8/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message} from 'antd';

class NewAddImgBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            imgStyle: {
                top: 165,
                width: 200,
                height: 200,
                left: 220
            },
            initImgStyle: {
                x: 0,
                y: 0
            },
            isShowImgMovePoint: false,
            movePointIndex: null
        }
    }

    render(){
        const {lang,isDrag} = this.props;
        const {imgStyle,isShowImgMovePoint} = this.state;
        let newStyle = this.trimDragDivStyle(imgStyle);
        let movePointsStyle = 'v-hide-div';
        if(isShowImgMovePoint){
            const newImgStyle = this.trimEditImgLiCoordinate();
            if(newImgStyle){
                newStyle = this.trimDragDivStyle(newImgStyle);
            }
            movePointsStyle = 'v-move-edit-div-style';
        }

        return (
            <div draggable={isDrag} style={newStyle} onDragStart={this.handleImgDragStart.bind(this)} onDragEnd={this.handleImgDragEnd.bind(this)}
                 onClick={this.handleImgShowMovePoint.bind(this)}>
                <ul className={movePointsStyle}>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,1)}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,2)}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,3)}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,4)}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,5)}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,6)}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,7)}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,8)}></li>
                </ul>
            </div>
        )
    }

    handleImgShowMovePoint(){
        const {isShowImgMovePoint} = this.state;
        this.setState({
            isShowImgMovePoint: !isShowImgMovePoint
        });
        if(this.props.onClick){
            this.props.onClick(!isShowImgMovePoint);
        }
    }

    handleEditImgByLiMove(index){
        if(this.props.onEditImg){
            this.props.onEditImg();
        }
        this.setState({
            movePointIndex: index
        });
    }

    handleImgDragStart(e){
        e = e || window.event;
        const {imgStyle} = this.state;
        let oldPageX = imgStyle.left || 0;
        let oldPageY = imgStyle.top || 0;
        this.setState({
            initImgStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX
            }
        });
        return false;
    }

    handleImgDragEnd(e){
        e = e || window.event;
        const {initImgStyle,imgStyle} = this.state;
        const moveToY = e.pageY - initImgStyle.y + 8 > 165 ? e.pageY - initImgStyle.y + 8 : imgStyle.top;
        const moveToX = e.pageX - initImgStyle.x > 220 ? e.pageX - initImgStyle.x : imgStyle.left;
        this.setState({
            imgStyle: {
                top: moveToY,
                left: moveToX
            }
        });
    }

    trimEditImgLiCoordinate(){
        const {editCoordinate} = this.props;
        const {movePointIndex,imgStyle} = this.state;
        let movePointStyle = null;
        if(editCoordinate){
            let divWidth = editCoordinate.x - imgStyle.left;
            let divHeight = editCoordinate.y - imgStyle.top;
            if(movePointIndex == 1){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: editCoordinate.x,
                    width: imgStyle.width - divWidth,
                    height: imgStyle.height - divHeight
                }
            }else if(movePointIndex == 2 || movePointIndex == 7){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: imgStyle.left,
                    width: imgStyle.width,
                    height: imgStyle.height - divHeight
                }
            }else if(movePointIndex == 3 || movePointIndex == 6 || movePointIndex == 8){
                movePointStyle = {
                    top: imgStyle.top,
                    left: imgStyle.left,
                    width: imgStyle.width - divWidth,
                    height: imgStyle.height - divHeight
                }
            }else if(movePointIndex == 4 || movePointIndex == 5){
                movePointStyle = {
                    top: imgStyle.top,
                    left: editCoordinate.x,
                    width: imgStyle.width - divWidth,
                    height: imgStyle.height
                }
            }
        }
        return movePointStyle;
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
            height: heightValue + 'px',
            backgroundColor: 'rgba(222,0,65,0.1)'
        };
    }
}

export default reduxUtility.connectComponent({
    component: NewAddImgBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});