/**
 * Created by benyue.liu on 2016/9/8.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Menu, Button, Icon, message } from 'antd';

class AddPointsBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            chartStyle: {
                top: 0,
                left: 0,
                width: 180,
                height: 200,
            },
            initPointStyle: {
                x: 0,
                y: 0,
            },
            isShowEditDiv: false,
            zIndex: null,
            statisticsParams: ['CP', 'sixSigma', 'LST', 'ACC'],
        };
    }

    render() {
        const { name, isDrag } = this.props;
        const { chartStyle, isShowEditDiv, statisticsParams, zIndex } = this.state;
        let newStyle = this.trimDragDivStyle(chartStyle);
        let deleteDivStyle = 'v-hide-div',
            ulChildren = [],
            ulChildrenValue = [];
        if (isShowEditDiv) {
            deleteDivStyle = 'v-edit-btn';
        }
        if (statisticsParams && statisticsParams.length) {
            statisticsParams.forEach((statistic, index) => {
                let name = statistic;
                if (statistic == 'sixSigma') {
                    name = '6σ';
                }
                let liItem = (
                    <li key={statistic}>
                        <div className="v-li-children-content">{name}</div>
                    </li>
                );
                let liItemValue = (
                    <li key={index}>
                        <div className="v-li-children-content">-</div>
                    </li>
                );
                ulChildrenValue.push(liItemValue);
                ulChildren.push(liItem);
            });
        }
        const subDivStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
        };
        if (zIndex) {
            newStyle.zIndex = zIndex;
        }
        return (
            <div
                draggable={isDrag}
                style={newStyle}
                tabIndex="1"
                onBlur={this.handleCancelEditPoint.bind(this)}
                onMouseUp={this.handleStopDragPoint.bind(this)}
                onDragStart={this.handleChartDragStart.bind(this)}
                onMouseMove={this.handleChartDragEnd.bind(this)}
            >
                <div style={subDivStyle} onClick={this.handleEditChartClick.bind(this)}>
                    <ul className="v-pointchart-top-ul">
                        <li>-1.5</li>
                        <li>AV:-</li>
                        <li>1.5</li>
                    </ul>
                    <div style={{ width: '180px', height: '117px' }}></div>
                    <div className="v-pointchart-middle-div">{name}</div>
                    <div className="v-pointchart-bottom-ul">
                        <ul>{ulChildren}</ul>
                        <ul>{ulChildrenValue}</ul>
                    </div>
                </div>
                <ul className={deleteDivStyle}>
                    <li onClick={this.handleDeleteNowModel.bind(this)}>
                        <Icon type="cross"></Icon>
                    </li>
                </ul>
            </div>
        );
    }

    componentWillMount() {
        this.initPointComponent(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.data != this.props.data) {
            this.initPointComponent(nextProps);
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { name, isDrag } = this.props;
        const { chartStyle, isShowEditDiv, statisticsParams, zIndex } = this.state;
        return (
            name != nextProps.name ||
            isDrag != nextProps.isDrag ||
            chartStyle != nextState.chartStyle ||
            isShowEditDiv != nextState.isShowEditDiv ||
            statisticsParams != nextState.statisticsParams ||
            zIndex != nextState.zIndex
        );
    }

    initPointComponent(nowProps) {
        const { data } = nowProps;
        if (data) {
            this.setState({
                chartStyle: {
                    top: data.top,
                    left: data.left,
                    width: data.width,
                    height: data.height,
                },
                pointId: data.pointId,
                statisticsParams: data.statisticsParams,
            });
        }
    }

    handleDeleteNowModel(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        const { data, onDelete } = this.props;
        if (onDelete) {
            onDelete(data.id);
        }
    }

    handleEditChartClick() {
        const { isShowEditDiv } = this.state;
        this.setState({
            isShowEditDiv: !isShowEditDiv,
        });
    }

    handleCancelEditPoint() {
        const { isShowEditDiv } = this.state;
        if (isShowEditDiv) {
            this.setState({
                isShowEditDiv: false,
            });
        }
    }

    handleChartDragStart(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.isDragPointBoxFlag = true;
        const { chartStyle } = this.state;
        let oldPageX = chartStyle.left || 0;
        let oldPageY = chartStyle.top || 0;
        this.setState({
            initPointStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX,
            },
            zIndex: 10,
        });
        return false;
    }

    handleChartDragEnd(e) {
        if (!this.isDragPointBoxFlag) {
            return;
        }
        e = e || window.event;
        const { initPointStyle, chartStyle, pointId, statisticsParams } = this.state;
        const moveToY = e.pageY - initPointStyle.y > 0 ? e.pageY - initPointStyle.y : chartStyle.top;
        const moveToX = e.pageX - initPointStyle.x > 0 ? e.pageX - initPointStyle.x : chartStyle.left;
        const { onChange, data } = this.props;
        if (onChange) {
            let layoutObj = {
                pointId: pointId,
                statisticsParams: statisticsParams,
                top: moveToY,
                left: moveToX,
                width: chartStyle.width,
                height: chartStyle.height,
            };
            const editedData = Object.assign({}, data, layoutObj);
            onChange(editedData, data.id);
        }
    }

    handleStopDragPoint() {
        this.isDragPointBoxFlag = false;
        this.setState({
            zIndex: null,
        });
    }

    trimDragDivStyle(style) {
        return {
            position: 'absolute',
            backgroundColor: '#ffffff',
            outline: 'none',
            cursor: 'move',
            top: style.top + 'px',
            left: style.left + 'px',
            width: style.width + 'px',
            height: style.height + 'px',
            border: '1px solid #d9d9d9',
        };
    }
}

export default reduxUtility.connectComponent({
    component: AddPointsBox,
    stateProps: ['lang'],
    actionProps: [],
});
