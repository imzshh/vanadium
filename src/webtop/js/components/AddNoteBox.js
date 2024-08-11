/**
 * Created by benyue.liu on 2016/9/2.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as fontUtility from '../utilities/fontUtility';
import { Menu, Button, message, Icon, Input } from 'antd';

import FontTypeModal from '../components/FontTypeModal';
const fontFamilyList = fontUtility.fontFamilies;
class AddNoteBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            noteStyle: {
                top: 0,
                width: 180,
                height: 200,
                left: 0,
            },
            initNoteStyle: {
                x: 0,
                y: 0,
            },
            isShowNoteMovePoint: false,
            fontTypeModalVisible: false,
            fontType: null,
            zIndex: null,
            text: null,
            movePointIndex: null,
        };
        this.isEditNoteDivFlag = false;
    }

    render() {
        const { lang, isDrag } = this.props;
        const { noteStyle, isShowNoteMovePoint, fontTypeModalVisible, fontType, text, zIndex } = this.state;
        let newStyle = this.trimDragDivStyle(noteStyle);
        let movePointsStyle = 'v-hide-div',
            liStyle = 'v-hide-div';
        if (isShowNoteMovePoint) {
            movePointsStyle = 'v-move-edit-div-style';
            liStyle = 'v-edit-btn';
        }
        const subDivStyle = {
            position: 'absolute',
            cursor: 'move',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            resize: 'none',
        };
        if (fontType) {
            subDivStyle.color = `rgb(${fontType.r},${fontType.g},${fontType.b})`;
        }
        if (fontType) {
            let newFontType = fontUtility.trimFontType(fontType);
            for (let key in newFontType) {
                if (key == 'r' || key == 'g' || key == 'b') {
                    continue;
                }
                if (newFontType[key]) {
                    subDivStyle[key] = newFontType[key];
                }
            }
        }
        if (zIndex) {
            newStyle.zIndex = zIndex;
        }
        return (
            <div style={newStyle} tabIndex="0" onBlur={this.handleCancelEditNote.bind(this)}>
                <Input
                    draggable={isDrag}
                    style={subDivStyle}
                    type="textarea"
                    value={text}
                    onDragStart={this.handleNoteDragStart.bind(this)}
                    onMouseMove={this.handleNoteDragEnd.bind(this)}
                    onChange={this.handleTextareaInputValueChange.bind(this)}
                    onClick={this.handleNoteShowMovePoint.bind(this)}
                    onMouseUp={this.handleStopDragNote.bind(this)}
                />
                <ul className={liStyle}>
                    <li onClick={this.handleDeleteNowNoteModel.bind(this)}>
                        <Icon type="cross"></Icon>
                    </li>
                    <li onClick={this.handleEditNoteFontFontType.bind(this)}>
                        <Icon type="setting"></Icon>
                    </li>
                </ul>
                <FontTypeModal
                    data={fontType}
                    visible={fontTypeModalVisible}
                    onShowModal={this.handleShowOrHideFontTypeModal.bind(this)}
                    onChange={this.handleFontTypeChange.bind(this)}
                />
                <ul className={movePointsStyle}>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this, 1)} style={{ cursor: 'nw-resize' }}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this, 2)} style={{ cursor: 'n-resize' }}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this, 3)} style={{ cursor: 'ne-resize' }}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this, 4)} style={{ cursor: 'w-resize' }}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this, 5)} style={{ cursor: 'e-resize' }}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this, 6)} style={{ cursor: 'sw-resize' }}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this, 7)} style={{ cursor: 's-resize' }}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this, 8)} style={{ cursor: 'se-resize' }}></li>
                </ul>
            </div>
        );
    }

    componentWillMount() {
        this.initNoteComponent(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.editCoordinate != this.props.editCoordinate && this.isEditNoteDivFlag) {
            this.trimEditImgLiCoordinate(nextProps);
        }
        if (nextProps.data != this.props.data) {
            this.initNoteComponent(nextProps);
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { init, isDrag } = this.props;
        const { noteStyle, isShowNoteMovePoint, fontTypeModalVisible, fontType, text, zIndex } = this.state;
        return (
            init != nextProps.init ||
            isDrag != nextProps.isDrag ||
            noteStyle != nextState.noteStyle ||
            isShowNoteMovePoint != nextState.isShowNoteMovePoint ||
            fontTypeModalVisible != nextState.fontTypeModalVisible ||
            fontType != nextState.fontType ||
            text != nextState.text ||
            zIndex != nextState.zIndex
        );
    }

    initNoteComponent(nowProps) {
        const { data, init } = nowProps;
        if (data) {
            const noteStyle = {
                left: data.left + init.x,
                top: data.top + init.y,
                width: data.width,
                height: data.height,
            };
            const fontType = {
                fontName: data.fontName || null,
                fontSize: data.fontSize || 0,
                fontStyle: data.fontStyle || 0,
                r: data.r || 0,
                g: data.g || 0,
                b: data.b || 0,
            };
            this.setState({
                noteStyle: noteStyle,
                fontType: fontType,
                text: data.text,
            });
        }
    }

    handleCancelEditNote() {
        // const {fontTypeModalVisible} = this.state;
        // if(!fontTypeModalVisible){
        //     this.setState({
        //         isShowNoteMovePoint: false
        //     });
        // }
    }

    handleShowOrHideFontTypeModal(visible) {
        this.setState({
            fontTypeModalVisible: visible,
        });
    }

    handleFontTypeChange(obj) {
        const { noteStyle, text } = this.state;
        this.trimNoteStyleData(noteStyle, obj, text);
    }

    handleEditNoteFontFontType(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.setState({
            fontTypeModalVisible: true,
        });
    }

    handleDeleteNowNoteModel(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        const { data, onDelete } = this.props;
        if (onDelete) {
            onDelete(data.id);
        }
    }

    handleTextareaInputValueChange(e) {
        const { noteStyle, fontType } = this.state;
        this.trimNoteStyleData(noteStyle, fontType, e.target.value);
    }

    trimNoteStyleData(noteStyle, fontType, text) {
        const { onChange, data, init } = this.props;
        const pointStyle = {
            top: noteStyle.top - init.y,
            left: noteStyle.left - init.x,
            width: noteStyle.width,
            height: noteStyle.height,
        };
        pointStyle.text = text;
        if (fontType) {
            for (let key in fontType) {
                if (fontType[key]) {
                    pointStyle[key] = fontType[key];
                }
            }
        }
        if (onChange) {
            const editedData = Object.assign({}, data, pointStyle);
            onChange(editedData, data.id);
        }
    }

    handleNoteShowMovePoint() {
        const { data, onEditNote } = this.props;
        const { isShowNoteMovePoint } = this.state;
        this.setState({
            isShowNoteMovePoint: !isShowNoteMovePoint,
        });
        if (onEditNote) {
            onEditNote(data.id, false);
        }
    }

    handleEditNoteByLiMove(pointIndex, e) {
        this.isEditNoteDivFlag = true;
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        const { data, onEditNote } = this.props;
        if (onEditNote) {
            onEditNote(data.id, true);
        }
        this.setState({
            movePointIndex: pointIndex,
        });
    }

    handleNoteDragStart(e) {
        this.isEditNoteDivFlag = false;
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.isDragNoteFlag = true;
        const { noteStyle } = this.state;
        let oldPageX = noteStyle.left || 0;
        let oldPageY = noteStyle.top || 0;
        this.setState({
            initNoteStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX,
            },
            zIndex: 10,
        });
        return false;
    }

    handleNoteDragEnd(e) {
        if (!this.isDragNoteFlag) {
            return;
        }
        e = e || window.event;
        const { init } = this.props;
        const { initNoteStyle, noteStyle } = this.state;
        const moveToY = e.pageY - initNoteStyle.y > init.y ? e.pageY - initNoteStyle.y : noteStyle.top;
        const moveToX = e.pageX - initNoteStyle.x > init.x ? e.pageX - initNoteStyle.x : noteStyle.left;
        const newStyle = {
            top: moveToY,
            left: moveToX,
            width: noteStyle.width,
            height: noteStyle.height,
        };
        const { fontType, text } = this.state;
        this.trimNoteStyleData(newStyle, fontType, text);
    }

    handleStopDragNote() {
        this.isDragNoteFlag = false;
        this.setState({
            zIndex: null,
        });
    }

    trimEditImgLiCoordinate(nowProps) {
        const { editCoordinate } = nowProps;
        const { movePointIndex, noteStyle } = this.state;
        let movePointStyle = null;
        if (editCoordinate) {
            let divWidth = editCoordinate.x - noteStyle.left;
            let divHeight = editCoordinate.y - noteStyle.top;
            if (movePointIndex == 1) {
                movePointStyle = {
                    top: editCoordinate.y,
                    left: editCoordinate.x,
                    width: noteStyle.width - divWidth,
                    height: noteStyle.height - divHeight,
                };
            } else if (movePointIndex == 2) {
                movePointStyle = {
                    top: editCoordinate.y,
                    left: noteStyle.left,
                    width: noteStyle.width,
                    height: noteStyle.height - divHeight,
                };
            } else if (movePointIndex == 3) {
                movePointStyle = {
                    top: editCoordinate.y,
                    left: noteStyle.left,
                    width: divWidth,
                    height: noteStyle.height - divHeight,
                };
            } else if (movePointIndex == 4) {
                movePointStyle = {
                    top: noteStyle.top,
                    left: editCoordinate.x,
                    width: noteStyle.width - divWidth,
                    height: noteStyle.height,
                };
            } else if (movePointIndex == 5) {
                movePointStyle = {
                    top: noteStyle.top,
                    left: noteStyle.left,
                    width: divWidth,
                    height: noteStyle.height,
                };
            } else if (movePointIndex == 6) {
                movePointStyle = {
                    top: noteStyle.top,
                    left: editCoordinate.x,
                    width: noteStyle.width - divWidth,
                    height: divHeight,
                };
            } else if (movePointIndex == 7) {
                movePointStyle = {
                    top: noteStyle.top,
                    left: noteStyle.left,
                    width: noteStyle.width,
                    height: divHeight,
                };
            } else if (movePointIndex == 8) {
                movePointStyle = {
                    top: noteStyle.top,
                    left: noteStyle.left,
                    width: divWidth,
                    height: divHeight,
                };
            }
        }
        if (movePointStyle) {
            const { fontType, text } = this.state;
            this.trimNoteStyleData(movePointStyle, fontType, text);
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
            outline: 'none',
            top: topValue + 'px',
            left: leftValue + 'px',
            width: widthValue + 'px',
            height: heightValue + 'px',
        };
    }
}

export default reduxUtility.connectComponent({
    component: AddNoteBox,
    stateProps: ['lang'],
    actionProps: [],
});
