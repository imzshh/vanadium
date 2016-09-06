/**
 * Created by benyue.liu on 2016/9/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Icon,Input,message} from 'antd';

import ColorPickerModal from '../components/ColorPickerModal';
import LineStyleModal from '../components/LineStyleModal';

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
            lineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            lineType: {
                width: 3,
                type: 'solid'
            },
            isEditLine: false,
            colorModalVisible: false,
            lineStyleModalVisible: false,
            lineEditDivIndex: null
        };
    }

    render(){
        const {zIndex,lang} = this.props;
        const {lineStyle,isEditLine,colorModalVisible,lineColor,lineStyleModalVisible,lineType} = this.state;
        if(!lineStyle.endX || !lineStyle.endY){
            return null;
        }
        const newLineStyle = {
            position: 'relative',
            zIndex: zIndex,
            cursor: 'hand',
            stroke:`rgba(${lineColor.r},${lineColor.g},${lineColor.b},${lineColor.a})`,
            strokeWidth: lineType.width || 1
        };
        if(lineType && lineType.type == 'dashed'){
            newLineStyle.strokeDasharray = "5,5";
        }
        const itemWidth = Math.abs(lineStyle.endX - lineStyle.beginX) + 8;
        const itemHeight = Math.abs(lineStyle.endY - lineStyle.beginY) + 8;
        const svgTop = lineStyle.endY > lineStyle.beginY ? lineStyle.beginY - 4 : lineStyle.endY - 4;
        const svgLeft = lineStyle.endX > lineStyle.beginX ? lineStyle.beginX - 4 : lineStyle.endX - 4;
        let svgStyle = {
            position: 'absolute',
            top: `${svgTop}px`,
            left: `${svgLeft}px`
        };
        const x1 = lineStyle.beginX - svgLeft;
        const x2 = lineStyle.endX - svgLeft;
        const y1 = lineStyle.beginY - svgTop;
        const y2 = lineStyle.endY - svgTop;
        let lineEditDragHtml = [],editDivStyle = null,divStyle = 'v-hide-div';
        if(isEditLine){
            lineEditDragHtml = this.trimLineEdit(lineStyle);
            editDivStyle = {
                position: 'absolute',
                top: svgTop,
                left: svgLeft + itemWidth
            };
            divStyle = 'v-edit-btn';
            svgStyle.border = '1px dashed #cccccc';
        }
        return (
            <div style={{ position: 'relative'}}>
                <svg width={`${itemWidth}px`} height={`${itemHeight}px`} style={svgStyle}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} style={newLineStyle}
                          onClick={this.handleLineClick.bind(this)}/>
                </svg>
                <ul style={editDivStyle} className={divStyle}>
                    <li onClick={this.handleDeleteNowLineModel.bind(this)}>
                        <Icon type="cross" />
                    </li>
                    <li onClick={this.handleSelectLineColor.bind(this)}>
                        {lang.color}
                    </li>
                    <li onClick={this.handleSettingLineStyle.bind(this)}>
                        {lang.lineType}
                    </li>
                </ul>
                {lineEditDragHtml}
                <ColorPickerModal visible={colorModalVisible} onShowModal={this.handleShowOrHideColorModal.bind(this)} onChange={this.handleColorChange.bind(this)}/>
                <LineStyleModal visible={lineStyleModalVisible} onShowModal={this.handleShowOrHideLineStyleModal.bind(this)} onChange={this.handleSettingLineStyleChange.bind(this)}/>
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

    handleSettingLineStyle(){
        this.setState({
            lineStyleModalVisible: true
        });
    }

    handleShowOrHideLineStyleModal(visible){
        this.setState({
            lineStyleModalVisible: visible
        });
    }

    handleSettingLineStyleChange(obj){
        this.setState({
            lineType: obj
        });
    }

    handleColorChange(obj){
        this.setState({
            lineColor: obj
        });
    }

    handleSelectLineColor(){
        this.setState({
            colorModalVisible: true
        });
    }

    handleShowOrHideColorModal(visible){
        this.setState({
            colorModalVisible: visible
        });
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
        e.preventDefault();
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
                width: '8px',
                height: '8px',
                cursor: 'move',
                border: '1px solid #666666'
            };
            firstDivStyle.left = line.beginX - 4;
            firstDivStyle.top = line.beginY - 4;
            let lineEditDragDiv = <div key={1} style={firstDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this,1)}></div>;
            lineEditPoints.push(lineEditDragDiv);
        }
        if(line.endX || line.endY){
            const secondDivStyle = {
                position: 'absolute',
                width: '8px',
                height: '8px',
                cursor: 'move',
                border: '1px solid #666666'
            };
            secondDivStyle.left = line.endX - 4;
            secondDivStyle.top = line.endY - 4;
            let lineEditDragDiv = <div key={2} style={secondDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this,2)}></div>;
            lineEditPoints.push(lineEditDragDiv);
        }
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