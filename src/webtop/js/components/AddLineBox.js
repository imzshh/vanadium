/**
 * Created by benyue.liu on 2016/9/2.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Menu, Button, Icon, Input, message } from 'antd';

import LineStyleModal from '../components/LineStyleModal';

class AddLineBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            lineStyle: {
                beginX: 0,
                beginY: 0,
                endX: 0,
                endY: 0,
            },
            lineType: {
                width: 3,
                type: 'solid',
                r: 0,
                g: 0,
                b: 0,
            },
            isEditLine: false,
            lineStyleModalVisible: false,
            lineEditDivIndex: null,
        };
    }

    render() {
        const { zIndex, lang } = this.props;
        const { lineStyle, isEditLine, lineStyleModalVisible, lineType } = this.state;
        if (!lineStyle.endX || !lineStyle.endY) {
            return null;
        }
        const newLineStyle = {
            position: 'relative',
            cursor: 'hand',
            stroke: `rgb(${lineType.r},${lineType.g},${lineType.b})`,
            strokeWidth: lineType.width || 2,
        };
        if (lineType && lineType.type == 'dashed') {
            newLineStyle.strokeDasharray = '5,5';
        }
        const itemWidth = Math.abs(lineStyle.endX - lineStyle.beginX) + 8;
        const itemHeight = Math.abs(lineStyle.endY - lineStyle.beginY) + 8;
        const svgTop = lineStyle.endY > lineStyle.beginY ? lineStyle.beginY - 4 : lineStyle.endY - 4;
        const svgLeft = lineStyle.endX > lineStyle.beginX ? lineStyle.beginX - 4 : lineStyle.endX - 4;
        let svgStyle = {
            position: 'absolute',
            top: `${svgTop}px`,
            left: `${svgLeft}px`,
        };
        const x1 = lineStyle.beginX - svgLeft;
        const x2 = lineStyle.endX - svgLeft;
        const y1 = lineStyle.beginY - svgTop;
        const y2 = lineStyle.endY - svgTop;
        let lineEditDragHtml = [],
            editDivStyle = null,
            divStyle = 'v-hide-div';
        if (isEditLine) {
            lineEditDragHtml = this.trimLineEdit(lineStyle);
            editDivStyle = {
                position: 'absolute',
                top: svgTop,
                left: svgLeft + itemWidth,
            };
            divStyle = 'v-edit-btn';
            svgStyle.border = '1px dashed #d9d9d9';
        }
        return (
            <div style={{ position: 'relative', outline: 'none' }} tabIndex="1" onBlur={this.handleCancelEditLine.bind(this)}>
                <svg width={`${itemWidth}px`} height={`${itemHeight}px`} style={svgStyle}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} style={newLineStyle} onClick={this.handleLineClick.bind(this)} />
                </svg>
                <ul style={editDivStyle} className={divStyle}>
                    <li onClick={this.handleDeleteNowLineModel.bind(this)}>
                        <Icon type="cross" />
                    </li>
                    <li onClick={this.handleSettingLineStyle.bind(this)}>
                        <Icon type="setting" />
                    </li>
                </ul>
                {lineEditDragHtml}
                <LineStyleModal
                    data={lineType}
                    visible={lineStyleModalVisible}
                    onShowModal={this.handleShowOrHideLineStyleModal.bind(this)}
                    onChange={this.handleSettingLineStyleChange.bind(this)}
                />
            </div>
        );
    }

    componentWillMount() {
        this.initLineComponent(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.data != this.props.data) {
            this.initLineComponent(nextProps);
        }
        if (nextProps.editCoordinate != this.props.editCoordinate) {
            this.trimEditImgLiCoordinate(nextProps);
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { lineStyle, isEditLine, lineStyleModalVisible, lineType } = this.state;
        return (
            lineStyle != nextState.lineStyle ||
            isEditLine != nextState.isEditLine ||
            lineStyleModalVisible != nextState.lineStyleModalVisible ||
            lineType != nextState.lineType
        );
    }

    handleCancelEditLine() {
        const { lineStyleModalVisible, isEditLine } = this.state;
        if (!lineStyleModalVisible && isEditLine) {
            this.setState({
                isEditLine: false,
            });
        }
    }

    handleSettingLineStyle(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.setState({
            lineStyleModalVisible: true,
        });
    }

    handleShowOrHideLineStyleModal(visible) {
        this.setState({
            lineStyleModalVisible: visible,
        });
    }

    handleSettingLineStyleChange(obj) {
        const { onChange, data } = this.props;
        if (onChange) {
            const { lineStyle } = this.state;
            const lineObj = {
                width: obj.width,
                r: obj.r,
                g: obj.g,
                b: obj.b,
                dashStyle: 0,
            };
            if (obj.type == 'dashed') {
                lineObj.dashStyle = 4;
            }
            const newStyle = Object.assign({}, data, lineStyle, lineObj);
            onChange(newStyle, data.id);
        }
    }

    initLineComponent(nowProps) {
        const { data } = nowProps;
        if (data) {
            const lineStyle = {
                beginX: data.beginX,
                beginY: data.beginY,
                endX: data.endX,
                endY: data.endY,
            };
            const lineType = {
                width: data.width || 2,
                type: data.dashStyle == 0 ? 'solid' : 'dashed',
                r: data.r || 0,
                g: data.g || 0,
                b: data.b || 0,
            };
            this.setState({
                lineStyle: lineStyle,
                lineType: lineType,
            });
        }
    }

    handleLineClick() {
        const { onEditLine, data } = this.props;
        const { isEditLine, lineEditDivIndex } = this.state;
        if (onEditLine) {
            onEditLine(data.id, false, lineEditDivIndex);
        }
        this.setState({
            isEditLine: !isEditLine,
        });
    }

    handleLineEditMouseDown(pointIndex, e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.editLineFlag = true;
        const { onEditLine, data } = this.props;
        if (onEditLine) {
            onEditLine(data.id, true, pointIndex);
        }
        this.setState({
            lineEditDivIndex: pointIndex,
        });
    }

    handleDeleteNowLineModel(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        const { data, onDelete } = this.props;
        if (onDelete) {
            onDelete(data.id);
        }
    }

    trimEditImgLiCoordinate(nowProps) {
        const { editCoordinate, onChange, data } = nowProps;
        const { lineEditDivIndex, lineStyle, lineType } = this.state;
        let movePointStyle = {
            width: lineType.width || 2,
            r: lineType.r || 0,
            g: lineType.g || 0,
            b: lineType.b || 0,
            dashStyle: lineType.type == 'solid' ? 0 : 4,
        };
        if (editCoordinate) {
            if (lineEditDivIndex == 1) {
                movePointStyle.beginX = editCoordinate.x;
                movePointStyle.beginY = editCoordinate.y;
                movePointStyle.endX = lineStyle.endX;
                movePointStyle.endY = lineStyle.endY;
            } else if (lineEditDivIndex == 2) {
                movePointStyle.beginX = lineStyle.beginX;
                movePointStyle.beginY = lineStyle.beginY;
                movePointStyle.endX = editCoordinate.x;
                movePointStyle.endY = editCoordinate.y;
            }
        }
        if (movePointStyle) {
            if (onChange) {
                const editedData = Object.assign({}, data, movePointStyle);
                onChange(editedData, data.id);
            }
        }
    }

    trimLineEdit(line) {
        let lineEditPoints = [];
        const divStyle = {
            position: 'absolute',
            backgroundColor: '#ffffff',
            width: '8px',
            height: '8px',
            cursor: 'move',
            border: '1px solid #666666',
        };
        if (line.beginX || line.beginY) {
            const firstDivStyle = Object.assign({}, divStyle);
            firstDivStyle.left = line.beginX - 4;
            firstDivStyle.top = line.beginY - 4;
            let lineEditDragDiv = <div key={1} style={firstDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this, 1)}></div>;
            lineEditPoints.push(lineEditDragDiv);
        }
        if (line.endX || line.endY) {
            const secondDivStyle = Object.assign({}, divStyle);
            secondDivStyle.left = line.endX - 4;
            secondDivStyle.top = line.endY - 4;
            let lineEditDragDiv = <div key={2} style={secondDivStyle} onMouseDown={this.handleLineEditMouseDown.bind(this, 2)}></div>;
            lineEditPoints.push(lineEditDragDiv);
        }
        return lineEditPoints;
    }
}

export default reduxUtility.connectComponent({
    component: AddLineBox,
    stateProps: ['lang'],
    actionProps: [],
});
