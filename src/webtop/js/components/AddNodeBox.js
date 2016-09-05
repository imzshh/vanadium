/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Upload,Icon,message} from 'antd';

class AddNodeBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            nodeStyle: {
                top: 0,
                width: 180,
                height: 200,
                left: 0
            },
            initNodeStyle: {
                x: 0,
                y: 0
            },
            isShowNodeMovePoint: false,
            movePointIndex: null,
            title: '',
            imgData: ''
        };
        this.isEditImgDivFlag = false;
    }

    render(){
        const {lang,isDrag} = this.props;
        const {nodeStyle,isShowNodeMovePoint,imgData,title} = this.state;
        let newStyle = this.trimDragDivStyle(nodeStyle);
        let movePointsStyle = 'v-hide-div',deleteDivStyle = 'v-hide-div';
        if(isShowNodeMovePoint){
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
        const titleStyle = {
            position: 'absolute',
            zIndex: 5,
            top: 0,
            left: 0,
            right: 0,
            height: '25px',
            lineHeight: '25px',
            textAlign: 'center'
        };
        return (
            <div style={newStyle}>
                <div style={titleStyle}>{title}</div>
                <Button style={upLoadStyle}>
                    {lang.uploadImg}
                    <input type="file" style={inputStyle} onChange={this.handleUploadImageClick.bind(this)}/>
                </Button>
                <img src={'data:image/jpg;base64,' + imgData} alt="" width={newStyle.width} height={newStyle.height} draggable={isDrag} style={subDivStyle}
                     onDragStart={this.handleNodeDragStart.bind(this)} onDragEnd={this.handleNodeDragEnd.bind(this)}
                     onClick={this.handleNodeShowMovePoint.bind(this)}/>
                <ul className={deleteDivStyle}>
                    <li onClick={this.handleDeleteNowImgModel.bind(this)}>
                        <Icon type="cross"></Icon>
                    </li>
                </ul>
                <ul className={movePointsStyle}>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this,1)} style={{cursor: 'nw-resize'}}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this,2)} style={{cursor: 'n-resize'}}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this,3)} style={{cursor: 'ne-resize'}}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this,4)} style={{cursor: 'w-resize'}}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this,5)} style={{cursor: 'e-resize'}}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this,6)} style={{cursor: 'sw-resize'}}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this,7)} style={{cursor: 's-resize'}}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this,8)} style={{cursor: 'se-resize'}}></li>
                </ul>
            </div>
        )
    }

    componentWillMount(){
        this.initAddNodeComponent(this.props);
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.editCoordinate != this.props.editCoordinate && this.isEditImgDivFlag){
            this.trimEditNodeLiCoordinate(nextProps);
        }
        if(nextProps.data != this.props.data){
            this.initAddNodeComponent(nextProps);
        }
    }

    initAddNodeComponent(nowProps){
        const {data,init} = nowProps;
        if(data){
            const nodeStyle = {
                left: data.left + init.x,
                top: data.top + init.y,
                width: data.width,
                height: data.height
            };
            this.setState({
                nodeStyle: nodeStyle,
                title: data.title,
                imgData: data.imageData
            });
        }
    }

    upLoadImg(nowProps,nowState,imgData){
        const {onChange,index,init} = nowProps;
        if(onChange){
            const {nodeStyle} = nowState;
            const newData = {
                left: nodeStyle.left - init.x,
                top: nodeStyle.top - init.y,
                width: nodeStyle.width,
                height: nodeStyle.height,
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

    handleNodeShowMovePoint(){
        const {isShowNodeMovePoint} = this.state;
        this.setState({
            isShowNodeMovePoint: !isShowNodeMovePoint
        });
        const {onEditNode,index} = this.props;
        if(onEditNode){
            onEditNode(index,false);
        }
    }

    handleEditNodeByMouseDown(pointIndex,e){
        e = e || window.event;
        e.stopPropagation();
        this.isEditImgDivFlag = true;
        const {onEditNode,index} = this.props;
        if(onEditNode){
            onEditNode(index,true);
        }
        this.setState({
            movePointIndex: pointIndex
        });
    }

    handleNodeDragStart(e){
        this.isEditImgDivFlag = false;
        e = e || window.event;
        const {nodeStyle} = this.state;
        let oldPageX = nodeStyle.left || 0;
        let oldPageY = nodeStyle.top || 0;
        this.setState({
            initNodeStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX
            }
        });
        return false;
    }

    handleNodeDragEnd(e){
        e = e || window.event;
        const {init,onChange,index} = this.props;
        const {initNodeStyle,nodeStyle,imgData} = this.state;
        const moveToY = e.pageY - initNodeStyle.y + 8 > init.y ? e.pageY - initNodeStyle.y + 8 : nodeStyle.top;
        const moveToX = e.pageX - initNodeStyle.x > init.x ? e.pageX - initNodeStyle.x : nodeStyle.left;
        if(onChange){
            const newData = {
                left: moveToX - init.x,
                top: moveToY - init.y,
                width: nodeStyle.width,
                height: nodeStyle.height,
                imageData: imgData
            };
            onChange(newData,index);
        }
    }

    trimEditNodeLiCoordinate(nowProps){
        const {editCoordinate,onChange,index,init} = nowProps;
        const {movePointIndex,nodeStyle,imgData} = this.state;
        let movePointStyle = null;
        if(editCoordinate){
            let divWidth = editCoordinate.x - nodeStyle.left;
            let divHeight = editCoordinate.y - nodeStyle.top;
            if(movePointIndex == 1){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: editCoordinate.x,
                    width: nodeStyle.width - divWidth,
                    height: nodeStyle.height - divHeight
                }
            }else if(movePointIndex == 2){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: nodeStyle.left,
                    width: nodeStyle.width,
                    height: nodeStyle.height - divHeight
                }
            }else if(movePointIndex == 3){
                movePointStyle = {
                    top: editCoordinate.y,
                    left: nodeStyle.left,
                    width: divWidth,
                    height: nodeStyle.height - divHeight
                }
            }else if(movePointIndex == 4){
                movePointStyle = {
                    top: nodeStyle.top,
                    left: editCoordinate.x,
                    width: nodeStyle.width - divWidth,
                    height: nodeStyle.height
                }
            }else if(movePointIndex == 5){
                movePointStyle = {
                    top: nodeStyle.top,
                    left: nodeStyle.left,
                    width: divWidth,
                    height: nodeStyle.height
                }
            }else if(movePointIndex == 6){
                movePointStyle = {
                    top: nodeStyle.top,
                    left: editCoordinate.x,
                    width: nodeStyle.width - divWidth,
                    height: divHeight
                }
            }else if(movePointIndex == 7){
                movePointStyle = {
                    top: nodeStyle.top,
                    left: nodeStyle.left,
                    width: nodeStyle.width,
                    height: divHeight
                }
            }else if(movePointIndex == 8){
                movePointStyle = {
                    top: nodeStyle.top,
                    left: nodeStyle.left,
                    width: divWidth,
                    height: divHeight
                }
            }
        }
        if(movePointStyle){
            if(onChange){
                const newStyle = {
                    top: movePointStyle.top - init.y,
                    left: movePointStyle.left - init.x,
                    width: movePointStyle.width,
                    height: movePointStyle.height,
                    imageData: imgData
                };
                onChange(newStyle,index);
            }
        }
    }

    trimDragDivStyle(style){
        const {init} = this.props;
        const topValue = style.top - init.y;
        const leftValue = style.left - init.x;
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
    component: AddNodeBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});