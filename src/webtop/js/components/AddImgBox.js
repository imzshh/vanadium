/**
 * Created by benyue.liu on 2016/9/1.
 */
import React, { Component } from 'react';
import * as pathUtility from '../utilities/pathUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as uploadUtility from '../utilities/uploadUtility';
import { Menu, Button, Upload, Icon, message } from 'antd';

class AddImgBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            imgStyle: {
                top: 0,
                width: 200,
                height: 200,
                left: 0,
            },
            initImgStyle: {
                x: 0,
                y: 0,
            },
            isShowImgMovePoint: false,
            movePointIndex: null,
            zIndex: null,
            imgData: '',
        };
        this.isEditImgDivFlag = false;
    }

    render() {
        const { lang, isDrag } = this.props;
        const { imgStyle, isShowImgMovePoint, imgData, zIndex } = this.state;
        let newStyle = this.trimDragDivStyle(imgStyle);
        let movePointsStyle = 'v-hide-div',
            deleteDivStyle = 'v-hide-div';
        if (isShowImgMovePoint) {
            movePointsStyle = 'v-move-edit-div-style';
            deleteDivStyle = 'v-edit-btn';
        }
        const subDivStyle = {
            position: 'absolute',
            cursor: 'move',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            border: '1px solid #d9d9d9',
        };
        const upLoadStyle = {
            position: 'relative',
            display: 'inline-block',
        };
        const inputStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '80px',
            bottom: 0,
            opacity: 0,
        };
        if (zIndex) {
            newStyle.zIndex = zIndex;
        }
        const imageUrl = pathUtility.parseImgUrl(imgData);
        return (
            <div style={newStyle} tabIndex="1" onBlur={this.handleCancelEditImg.bind(this)}>
                <div className="v-component-overflow-hidden">
                    <img
                        src={imageUrl}
                        alt=""
                        width={newStyle.width}
                        height={newStyle.height}
                        draggable={isDrag}
                        style={subDivStyle}
                        onDragStart={this.handleImgDragStart.bind(this)}
                        onMouseMove={this.handleImgDragEnd.bind(this)}
                        onMouseUp={this.handleStopDragImg.bind(this)}
                        onClick={this.handleImgShowMovePoint.bind(this)}
                    />
                    <Button style={upLoadStyle}>
                        {lang.uploadImg}
                        <input type="file" style={inputStyle} onChange={this.handleUploadImageClick.bind(this)} />
                    </Button>
                </div>
                <ul className={deleteDivStyle}>
                    <li onClick={this.handleDeleteNowImgModel.bind(this)}>
                        <Icon type="cross"></Icon>
                    </li>
                </ul>
                <ul className={movePointsStyle}>
                    <li onMouseDown={this.handleEditImgByMouseDown.bind(this, 1)} style={{ cursor: 'nw-resize' }}></li>
                    <li onMouseDown={this.handleEditImgByMouseDown.bind(this, 2)} style={{ cursor: 'n-resize' }}></li>
                    <li onMouseDown={this.handleEditImgByMouseDown.bind(this, 3)} style={{ cursor: 'ne-resize' }}></li>
                    <li onMouseDown={this.handleEditImgByMouseDown.bind(this, 4)} style={{ cursor: 'w-resize' }}></li>
                    <li onMouseDown={this.handleEditImgByMouseDown.bind(this, 5)} style={{ cursor: 'e-resize' }}></li>
                    <li onMouseDown={this.handleEditImgByMouseDown.bind(this, 6)} style={{ cursor: 'sw-resize' }}></li>
                    <li onMouseDown={this.handleEditImgByMouseDown.bind(this, 7)} style={{ cursor: 's-resize' }}></li>
                    <li onMouseDown={this.handleEditImgByMouseDown.bind(this, 8)} style={{ cursor: 'se-resize' }}></li>
                </ul>
            </div>
        );
    }

    componentWillMount() {
        this.initAddImgComponent(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.editCoordinate != this.props.editCoordinate && this.isEditImgDivFlag) {
            this.trimEditImgLiCoordinate(nextProps);
        }
        if (nextProps.data != this.props.data) {
            this.initAddImgComponent(nextProps);
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { init, isDrag } = this.props;
        const { imgStyle, isShowImgMovePoint, imgData, zIndex } = this.state;
        return (
            init != nextProps.init ||
            isDrag != nextProps.isDrag ||
            imgStyle != nextState.imgStyle ||
            isShowImgMovePoint != nextState.isShowImgMovePoint ||
            imgData != nextState.imgData ||
            zIndex != nextState.zIndex
        );
    }

    initAddImgComponent(nowProps) {
        const { data, init } = nowProps;
        if (data) {
            const imgStyle = {
                left: data.left + init.x,
                top: data.top + init.y,
                width: data.width,
                height: data.height,
            };
            this.setState({
                imgStyle: imgStyle,
                imgData: data.imageData,
            });
        }
    }

    handleCancelEditImg() {
        const { isShowImgMovePoint } = this.state;
        if (isShowImgMovePoint) {
            this.setState({
                isShowImgMovePoint: false,
            });
        }
    }

    upLoadImg(imgData) {
        const { onChange, data, init } = this.props;
        if (onChange) {
            const { imgStyle } = this.state;
            const newData = {
                left: imgStyle.left - init.x,
                top: imgStyle.top - init.y,
                width: imgStyle.width,
                height: imgStyle.height,
                imageData: imgData,
            };
            const editedData = Object.assign({}, data, newData);
            onChange(editedData, data.id);
        }
    }

    handleUploadImageClick(e) {
        const { repositories, setError } = this.props;
        let f = e.target.files[0];
        let reg = /image\/.*/i;
        if (f.type.match(reg)) {
            uploadUtility.uploadImage(f, repositories, (err, data) => {
                if (err) {
                    setError && setError(err);
                    return false;
                }
                this.setState(
                    {
                        imgData: data.imgData,
                    },
                    () => {
                        this.upLoadImg(data.imgData);
                    },
                );
            });
        }
    }

    handleDeleteNowImgModel(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        const { data, onDelete } = this.props;
        if (onDelete) {
            onDelete(data.id);
        }
    }

    handleImgShowMovePoint() {
        const { isShowImgMovePoint } = this.state;
        this.setState({
            isShowImgMovePoint: !isShowImgMovePoint,
        });
        const { onEditImg, data } = this.props;
        if (onEditImg) {
            onEditImg(data.id, false);
        }
    }

    handleEditImgByMouseDown(pointIndex, e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.isEditImgDivFlag = true;
        const { onEditImg, data } = this.props;
        if (onEditImg) {
            onEditImg(data.id, true);
        }
        this.setState({
            movePointIndex: pointIndex,
        });
    }

    handleImgDragStart(e) {
        this.isEditImgDivFlag = false;
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.isDragImgFlag = true;
        const { imgStyle } = this.state;
        let oldPageX = imgStyle.left || 0;
        let oldPageY = imgStyle.top || 0;
        this.setState({
            initImgStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX,
            },
            zIndex: 10,
        });
        return false;
    }

    handleImgDragEnd(e) {
        e = e || window.event;
        if (!this.isDragImgFlag) {
            return;
        }
        const { init, onChange, data } = this.props;
        const { initImgStyle, imgStyle, imgData } = this.state;
        const moveToY = e.pageY - initImgStyle.y > init.y ? e.pageY - initImgStyle.y : imgStyle.top;
        const moveToX = e.pageX - initImgStyle.x > init.x ? e.pageX - initImgStyle.x : imgStyle.left;
        if (onChange) {
            const newData = {
                left: moveToX - init.x,
                top: moveToY - init.y,
                width: imgStyle.width,
                height: imgStyle.height,
                imageData: imgData,
            };
            const editedData = Object.assign({}, data, newData);
            onChange(editedData, data.id);
        }
    }

    handleStopDragImg() {
        this.isDragImgFlag = false;
        this.setState({
            zIndex: null,
        });
    }

    trimEditImgLiCoordinate(nowProps) {
        const { editCoordinate, onChange, data, init } = nowProps;
        const { movePointIndex, imgStyle, imgData } = this.state;
        let movePointStyle = null;
        if (editCoordinate) {
            let divWidth = editCoordinate.x - imgStyle.left;
            let divHeight = editCoordinate.y - imgStyle.top;
            if (movePointIndex == 1) {
                movePointStyle = {
                    top: editCoordinate.y,
                    left: editCoordinate.x,
                    width: imgStyle.width - divWidth,
                    height: imgStyle.height - divHeight,
                };
            } else if (movePointIndex == 2) {
                movePointStyle = {
                    top: editCoordinate.y,
                    left: imgStyle.left,
                    width: imgStyle.width,
                    height: imgStyle.height - divHeight,
                };
            } else if (movePointIndex == 3) {
                movePointStyle = {
                    top: editCoordinate.y,
                    left: imgStyle.left,
                    width: divWidth,
                    height: imgStyle.height - divHeight,
                };
            } else if (movePointIndex == 4) {
                movePointStyle = {
                    top: imgStyle.top,
                    left: editCoordinate.x,
                    width: imgStyle.width - divWidth,
                    height: imgStyle.height,
                };
            } else if (movePointIndex == 5) {
                movePointStyle = {
                    top: imgStyle.top,
                    left: imgStyle.left,
                    width: divWidth,
                    height: imgStyle.height,
                };
            } else if (movePointIndex == 6) {
                movePointStyle = {
                    top: imgStyle.top,
                    left: editCoordinate.x,
                    width: imgStyle.width - divWidth,
                    height: divHeight,
                };
            } else if (movePointIndex == 7) {
                movePointStyle = {
                    top: imgStyle.top,
                    left: imgStyle.left,
                    width: imgStyle.width,
                    height: divHeight,
                };
            } else if (movePointIndex == 8) {
                movePointStyle = {
                    top: imgStyle.top,
                    left: imgStyle.left,
                    width: divWidth,
                    height: divHeight,
                };
            }
        }
        if (movePointStyle) {
            if (onChange) {
                const newStyle = {
                    top: movePointStyle.top - init.y,
                    left: movePointStyle.left - init.x,
                    width: movePointStyle.width,
                    height: movePointStyle.height,
                    imageData: imgData,
                };
                const editedData = Object.assign({}, data, newStyle);
                onChange(editedData, data.id);
            }
        }
    }

    trimDragDivStyle(style) {
        const { init } = this.props;
        const topValue = style.top - init.y;
        const leftValue = style.left - init.x;
        const widthValue = style.width;
        const heightValue = style.height;
        return {
            position: 'absolute',
            textAlign: 'center',
            outline: 'none',
            lineHeight: heightValue + 'px',
            top: topValue + 'px',
            left: leftValue + 'px',
            width: widthValue + 'px',
            height: heightValue + 'px',
        };
    }
}

export default reduxUtility.connectComponent({
    component: AddImgBox,
    stateProps: ['lang', 'repositories'],
    actionProps: ['setError'],
});
