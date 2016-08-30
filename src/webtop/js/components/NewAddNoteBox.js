/**
 * Created by benyue.liu on 2016/8/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message,Icon,Input} from 'antd';

import ColorPickerModal from '../components/ColorPickerModal';
import FontTypeModal from '../components/FontTypeModal';
const fontFamilyList = [{value:'SimSun',name: '宋体'},{value:'SimHei',name: '黑体'},{value:'Microsoft YaHei',name:'微软雅黑'},{value:'Microsoft JhengHei',name:'微软正黑体'},
    {value:'NSimSun',name:'新宋体'},{value:'DFKai-SB',name:'标楷体'},{value:'FangSong',name:'仿宋'},{value:'KaiTi',name:'楷体'},
    {value:'FangSong_GB2312',name: '仿宋_GB2312'},{value:'KaiTi_GB2312',name: '楷体_GB2312'}];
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
            colorPickerModalVisible: false,
            fontTypeModalVisible: false,
            textColor: null,
            fontType: null,
            text: null,
            movePointIndex: null
        };
        this.isEditNoteDivFlag = false;
    }

    render(){
        const {lang,isDrag} = this.props;
        const {noteStyle,isShowNoteMovePoint,textColor,colorPickerModalVisible,fontTypeModalVisible,fontType,text} = this.state;
        let newStyle = this.trimDragDivStyle(noteStyle);
        let movePointsStyle = 'v-hide-div',liStyle = 'v-hide-div';
        if(isShowNoteMovePoint){
            movePointsStyle = 'v-move-edit-div-style';
            liStyle = "v-edit-btn";
        }
        const subDivStyle = {
            position: 'absolute',
            cursor: 'move',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            resize: 'none'
        };
        if(textColor){
            subDivStyle.color = `rgba(${textColor.r},${textColor.g},${textColor.b},${textColor.a})`;
        }
        if(fontType){
            let newFontType = this.trimFontStyle();
            for(let key in newFontType){
                if(newFontType[key]){
                    subDivStyle[key] = newFontType[key];
                }
            }
        }
        return (
            <div style={newStyle} onClick={this.handleNoteShowMovePoint.bind(this)}>
                <Input draggable={isDrag} style={subDivStyle} type="textarea" value={text} onDragStart={this.handleNoteDragStart.bind(this)} onDragEnd={this.handleNoteDragEnd.bind(this)}
                           onChange={this.handleTextareaInputValueChange.bind(this)}/>
                <ul className={liStyle}>
                    <li onClick={this.handleDeleteNowNoteModel.bind(this)}>
                        <Icon type="cross"></Icon>
                    </li>
                    <li onClick={this.handleEditNoteFontColor.bind(this)}>
                        {lang.fontColor}
                    </li>
                    <li onClick={this.handleEditNoteFontFontType.bind(this)}>
                        {lang.fontType}
                    </li>
                </ul>
                <ColorPickerModal visible={colorPickerModalVisible} onShowModal={this.handleShowOrHideColorModal.bind(this)} onChange={this.handleColorChange.bind(this)}/>
                <FontTypeModal visible={fontTypeModalVisible} onShowModal={this.handleShowOrHideFontTypeModal.bind(this)} onChange={this.handleFontTypeChange.bind(this)}/>
                <ul className={movePointsStyle}>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,1)} style={{cursor: 'nw-resize'}}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,2)} style={{cursor: 'n-resize'}}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,3)} style={{cursor: 'ne-resize'}}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,4)} style={{cursor: 'w-resize'}}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,5)} style={{cursor: 'e-resize'}}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,6)} style={{cursor: 'sw-resize'}}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,7)} style={{cursor: 's-resize'}}></li>
                    <li onMouseDown={this.handleEditNoteByLiMove.bind(this,8)} style={{cursor: 'se-resize'}}></li>
                </ul>
            </div>
        )
    }

    componentWillMount(){
        const {data,index} = this.props;
        let noteIndex = 0;
        if(data){
            data.forEach(item => {
                if(item.componentType == 'Note'){
                    noteIndex++;
                    if((noteIndex - 1) == index){
                        const config = item.componentConfig;
                        const noteStyle = {
                            left: item.left + 220,
                            top: item.top + 165,
                            width: item.width,
                            height: item.height
                        };
                        const colorObj = {
                            r: config.r,
                            g: config.g,
                            b: config.b,
                            a: config.a
                        };
                        const fontType = {
                            fontName: config.fontName || null,
                            fontSize: config.fontSize || 0,
                            fontStyle: config.fontStyle || 0
                        };
                        this.setState({
                            noteStyle: noteStyle,
                            fontType: fontType,
                            text: config.text,
                            textColor: colorObj
                        });
                    }
                }
            });
        }
    }

    componentDidMount(){
        const {noteStyle,textColor,fontType,text} = this.state;
        this.trimNoteStyleData(noteStyle,textColor,fontType,text);
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.editCoordinate != this.props.editCoordinate && this.isEditNoteDivFlag){
            this.trimEditImgLiCoordinate(nextProps);
        }
    }

    trimFontStyle(){
        const {fontType} = this.state;
        let fontFamily = 'normal';
        fontFamilyList.forEach(list => {
            if(fontType.fontName == list.name){
                fontFamily = list.value;
            }
        });
        let newStyle = {
            fontStyle: 'normal',
            fontFamily: fontFamily,
            fontSize: fontType.fontSize ? parseInt(fontType.fontSize) : 'inherit'
        };
        if((fontType.fontStyle & 1) == 1){
            newStyle.fontWeight = 'bold';
        }
        if((fontType.fontStyle & 2) == 2){
            newStyle.fontStyle = 'italic';
        }
        if((fontType.fontStyle & 3) == 3){
            newStyle.fontWeight = 'bold';
            newStyle.fontStyle = 'oblique';
        }
        if((fontType.fontStyle & 4) == 4){
            newStyle.textDecoration = 'underline';
        }
        if((fontType.fontStyle & 8) == 8){
            newStyle.textDecoration = 'line-through';
        }
        return newStyle;
    }


    handleShowOrHideColorModal(visible){
        this.setState({
            colorPickerModalVisible: visible
        });
    }

    handleShowOrHideFontTypeModal(visible){
        this.setState({
            fontTypeModalVisible: visible
        });
    }

    handleColorChange(obj){
        const {noteStyle,fontType,text} = this.state;
        this.trimNoteStyleData(noteStyle,obj,fontType,text);
        this.setState({
            textColor: obj
        });
    }

    handleFontTypeChange(obj){
        const {noteStyle,textColor,text} = this.state;
        this.trimNoteStyleData(noteStyle,textColor,obj,text);
        this.setState({
            fontType: obj
        });
    }

    handleEditNoteFontColor(){
        this.setState({
            colorPickerModalVisible: true
        });
    }

    handleEditNoteFontFontType(){
        this.setState({
            fontTypeModalVisible: true
        });
    }

    handleDeleteNowNoteModel(e){
        e = e || window.event;
        const {index,onDelete} = this.props;
        e.stopPropagation();
        if(onDelete){
            onDelete(index);
        }
    }

    handleTextareaInputValueChange(e){
        const {noteStyle,textColor,fontType} = this.state;
        this.trimNoteStyleData(noteStyle,textColor,fontType,e.target.value);
        this.setState({
            text: e.target.value
        });
    }

    trimNoteStyleData(noteStyle,textColor,fontType,text){
        const {onChange,index} = this.props;
        const pointStyle = {
            top: noteStyle.top - 165,
            left: noteStyle.left - 220,
            width: noteStyle.width,
            height: noteStyle.height
        };
        if(text){
            pointStyle.text = text;
        }
        if(textColor){
            pointStyle.r = textColor.r;
            pointStyle.g = textColor.g;
            pointStyle.b = textColor.b;
            pointStyle.a = textColor.a;
        }
        if(fontType){
            for(let key in fontType){
                if(fontType[key]){
                    pointStyle[key] = fontType[key];
                }
            }
        }
        if(onChange){
            onChange(pointStyle,index);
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
        const newStyle = {
            top: moveToY,
            left: moveToX,
            width: noteStyle.width,
            height: noteStyle.height
        };
        this.setState({
            noteStyle: newStyle
        });
        const {textColor,fontType,text} = this.state;
        this.trimNoteStyleData(newStyle,textColor,fontType,text);
    }

    trimEditImgLiCoordinate(nowProps){
        const {editCoordinate} = nowProps;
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
            const {textColor,fontType,text} = this.state;
            this.trimNoteStyleData(movePointStyle,textColor,fontType,text);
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