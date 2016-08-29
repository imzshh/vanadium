/**
 * Created by benyue.liu on 2016/8/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import base64 from 'base-64';
import {Menu,Button,Upload,Icon,message} from 'antd';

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
            movePointIndex: null,
            imgData: ''
        };
        this.isEditImgDivFlag = false;
    }

    render(){
        const {lang,isDrag} = this.props;
        const {imgStyle,isShowImgMovePoint,imgData} = this.state;
        let newStyle = this.trimDragDivStyle(imgStyle);
        let movePointsStyle = 'v-hide-div',deleteDivStyle = 'v-hide-div';
        if(isShowImgMovePoint){
            movePointsStyle = 'v-move-edit-div-style';
            deleteDivStyle = "v-edit-btn";
        }
        const subDivStyle = {
            position: 'absolute',
            cursor: 'move',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            border: '1px solid #666666'
        };
        const upLoadStyle = {
            position: 'relative',
            display: 'inline-block',
            zIndex: 10
        };
        const inputStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '80px',
            bottom: 0,
            opacity: 0
        };
        return (
            <div style={newStyle}>
                <Button style={upLoadStyle}>
                    {lang.uploadImg}
                    <input type="file" style={inputStyle} onChange={this.handleUploadImageClick.bind(this)}/>
                </Button>
                <img src={'data:image/jpg;base64,' + imgData} alt="" width={newStyle.width} height={newStyle.height} draggable={isDrag} style={subDivStyle}
                            onDragStart={this.handleImgDragStart.bind(this)} onDragEnd={this.handleImgDragEnd.bind(this)}
                            onClick={this.handleImgShowMovePoint.bind(this)}/>
                <ul className={deleteDivStyle}>
                    <li onClick={this.handleDeleteNowImgModel.bind(this)}>
                        <Icon type="cross"></Icon>
                    </li>
                </ul>
                <ul className={movePointsStyle}>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,1)} style={{cursor: 'nw-resize'}}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,2)} style={{cursor: 'n-resize'}}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,3)} style={{cursor: 'ne-resize'}}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,4)} style={{cursor: 'w-resize'}}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,5)} style={{cursor: 'e-resize'}}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,6)} style={{cursor: 'sw-resize'}}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,7)} style={{cursor: 's-resize'}}></li>
                    <li onMouseDown={this.handleEditImgByLiMove.bind(this,8)} style={{cursor: 'se-resize'}}></li>
                </ul>
            </div>
        )
    }

    componentWillMount(){
        this.initAddImgComponent(this.props);
    }

    componentDidMount(){
        const {imgData} = this.state;
        this.upLoadImg(this.props,this.state,imgData);
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.editCoordinate != this.props.editCoordinate && this.isEditImgDivFlag){
            this.trimEditImgLiCoordinate(nextProps);
        }
        if(nextProps.data != this.props.data){
            this.initAddImgComponent(nextProps);
        }
    }

    initAddImgComponent(nowProps){
        const {data,index} = nowProps;
        let imgIndex = 0;
        if(data){
            data.forEach(item => {
                if(item.componentType == 'PartPicture'){
                    imgIndex++;
                    if((imgIndex - 1) == index){
                        const config = item.componentConfig;
                        const imgStyle = {
                            left: item.left + 220,
                            top: item.top + 165,
                            width: item.width,
                            height: item.height
                        };
                        this.setState({
                            imgStyle: imgStyle,
                            imgData: config.imageData
                        });
                    }
                }
            });
        }
    }

    upLoadImg(nowProps,nowState,imgData){
        const {onChange,index} = nowProps;
        if(onChange){
            const {imgStyle} = nowState;
            const newData = {
                left: imgStyle.left - 220,
                top: imgStyle.top - 165,
                width: imgStyle.width,
                height: imgStyle.height,
                imageData: imgData
            };
            onChange(newData,index);
        }
    }

    handleUploadImageClick(e){
        let f = e.target.files[0];
        let reader = new FileReader();
        let self = this,ireg = /image\/.*/i;
        if(f.type.match(ireg)){
            reader.onload = (function(file) {
                return function(e) {
                    let result = this.result;
                    let data = result.substring(result.indexOf('base64,') + 7);
                    self.upLoadImg(self.props,self.state,data);
                    self.setState({
                        imgData: data
                    });
                };
            })(f);
            reader.readAsDataURL(f);
        }
    }

    handleDeleteNowImgModel(e){
        e = e || window.event;
        const {index,onDelete} = this.props;
        e.stopPropagation();
        if(onDelete){
            onDelete(index);
        }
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

    handleEditImgByLiMove(index,e){
        e = e || window.event;
        e.stopPropagation();
        this.isEditImgDivFlag = true;
        if(this.props.onEditImg){
            this.props.onEditImg();
        }
        this.setState({
            movePointIndex: index
        });
    }

    handleImgDragStart(e){
        this.isEditImgDivFlag = false;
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
        const {initImgStyle,imgStyle,imgData} = this.state;
        const moveToY = e.pageY - initImgStyle.y + 8 > 165 ? e.pageY - initImgStyle.y + 8 : imgStyle.top;
        const moveToX = e.pageX - initImgStyle.x > 220 ? e.pageX - initImgStyle.x : imgStyle.left;
        this.setState({
            imgStyle: {
                top: moveToY,
                left: moveToX,
                width: imgStyle.width,
                height: imgStyle.height
            }
        });
        this.upLoadImg(this.props,this.state,imgData);
    }

    trimEditImgLiCoordinate(nowProps){
        const {editCoordinate,onChange,index} = nowProps;
        const {movePointIndex,imgStyle,imgData} = this.state;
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
            }else if(movePointIndex == 2){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: imgStyle.left,
                    width: imgStyle.width,
                    height: imgStyle.height - divHeight
                }
            }else if(movePointIndex == 3){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: imgStyle.left,
                    width: divWidth,
                    height: imgStyle.height - divHeight
                }
            }else if(movePointIndex == 4){
                movePointStyle = {
                    top: imgStyle.top,
                    left: editCoordinate.x,
                    width: imgStyle.width - divWidth,
                    height: imgStyle.height
                }
            }else if(movePointIndex == 5){
                movePointStyle = {
                    top: imgStyle.top,
                    left: imgStyle.left,
                    width: divWidth,
                    height: imgStyle.height
                }
            }else if(movePointIndex == 6){
                movePointStyle = {
                    top: imgStyle.top,
                    left: editCoordinate.x,
                    width: imgStyle.width - divWidth,
                    height: divHeight
                }
            }else if(movePointIndex == 7){
                movePointStyle = {
                    top: imgStyle.top,
                    left: imgStyle.left,
                    width: imgStyle.width,
                    height: divHeight
                }
            }else if(movePointIndex == 8){
                movePointStyle = {
                    top: imgStyle.top,
                    left: imgStyle.left,
                    width: divWidth,
                    height: divHeight
                }
            }
        }
        if(movePointStyle){
            this.setState({
                imgStyle: movePointStyle
            });
            if(onChange){
                const newStyle = {
                    top: movePointStyle.top - 165,
                    left: movePointStyle.left - 220,
                    width: movePointStyle.width,
                    height: movePointStyle.height,
                    imageData: imgData
                };
                onChange(newStyle,index);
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
            textAlign: 'center',
            lineHeight:heightValue + 'px',
            top: topValue + 'px',
            left: leftValue + 'px',
            width: widthValue + 'px',
            height: heightValue + 'px'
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