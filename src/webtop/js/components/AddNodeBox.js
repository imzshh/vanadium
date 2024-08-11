/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, { Component } from 'react';
import * as pathUtility from '../utilities/pathUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as uploadUtility from '../utilities/uploadUtility';
import { Menu, Button, Upload, Form, Icon, message } from 'antd';
const createForm = Form.create;
import SettingSummaryNodeModal from '../components/SettingSummaryNodeModal';

class AddNodeBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            nodeStyle: {
                top: 0,
                width: 180,
                height: 200,
                left: 0,
            },
            initNodeStyle: {
                x: 0,
                y: 0,
            },
            isShowNodeMovePoint: false,
            settingNodeModalVisible: false,
            movePointIndex: null,
            nodeData: null,
            zIndex: null,
            SettingSummaryNodeModal: createForm()(SettingSummaryNodeModal),
            imgData: '',
        };
        this.isEditImgDivFlag = false;
    }

    render() {
        const { lang, isDrag, data, subNode } = this.props;
        const { nodeStyle, isShowNodeMovePoint, imgData, nodeData, settingNodeModalVisible, SettingSummaryNodeModal, zIndex } = this.state;
        let newStyle = this.trimDragDivStyle(nodeStyle);
        let movePointsStyle = 'v-hide-div',
            deleteDivStyle = 'v-hide-div';
        if (isShowNodeMovePoint) {
            movePointsStyle = 'v-move-edit-div-style';
            deleteDivStyle = 'v-edit-btn';
        }
        const subDivStyle = {
            position: 'absolute',
            cursor: 'move',
            top: '25px',
            left: 0,
            right: 0,
            height: `${nodeStyle.height - 60}px`,
        };
        let title = '',
            subNodeHtml = '',
            titleStyle = 'v-no-node-component-title';
        if (nodeData) {
            title = nodeData.title;
            if (nodeData.targetType == 'Node') {
                if (subNode && subNode.length) {
                    titleStyle = 'v-node-component-title';
                }
                subNodeHtml = (
                    <div className="v-setting-children-node">
                        <span onClick={this.handleSettingSubNodeClick.bind(this)}>{lang.settingSubNode}</span>
                    </div>
                );
            }
        }
        if (!imgData) {
            subDivStyle.opacity = 0;
        }
        if (zIndex) {
            newStyle.zIndex = zIndex;
        }
        const imageUrl = pathUtility.parseImgUrl(imgData);
        return (
            <div style={newStyle} tabIndex="1" onBlur={this.handleComponentBlur.bind(this)} onClick={this.handleNodeShowMovePoint.bind(this)}>
                <div className="v-component-overflow-hidden">
                    <div className={titleStyle} onClick={this.handleViewSubNodeClick.bind(this)}>
                        <span>{title}</span>
                    </div>
                    {subNodeHtml}
                    <img
                        src={imageUrl}
                        alt=""
                        width={newStyle.width}
                        height={`${nodeStyle.height - 60}px`}
                        draggable={isDrag}
                        style={subDivStyle}
                        onDragStart={this.handleNodeDragStart.bind(this)}
                        onMouseMove={this.handleNodeDragEnd.bind(this)}
                        onMouseUp={this.handleStopDragNode.bind(this)}
                    />
                    <Button className="v-upload-btn">
                        {lang.uploadImg}
                        <input type="file" onChange={this.handleUploadImageClick.bind(this)} />
                    </Button>
                </div>
                <ul className={deleteDivStyle}>
                    <li onClick={this.handleDeleteNowNodeModel.bind(this)}>
                        <Icon type="cross"></Icon>
                    </li>
                    <li onClick={this.handleSettingNowNodeModel.bind(this)}>
                        <Icon type="setting"></Icon>
                    </li>
                </ul>
                <ul className={movePointsStyle}>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this, 1)} style={{ cursor: 'nw-resize' }}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this, 2)} style={{ cursor: 'n-resize' }}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this, 3)} style={{ cursor: 'ne-resize' }}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this, 4)} style={{ cursor: 'w-resize' }}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this, 5)} style={{ cursor: 'e-resize' }}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this, 6)} style={{ cursor: 'sw-resize' }}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this, 7)} style={{ cursor: 's-resize' }}></li>
                    <li onMouseDown={this.handleEditNodeByMouseDown.bind(this, 8)} style={{ cursor: 'se-resize' }}></li>
                </ul>
                <SettingSummaryNodeModal
                    key={2}
                    visible={settingNodeModalVisible}
                    data={nodeData}
                    onChange={this.handleSettingSummaryNodeChange.bind(this)}
                    onShowModal={this.handleShowOrHideSettingNodeModal.bind(this)}
                />
            </div>
        );
    }

    componentWillMount() {
        this.initAddNodeComponent(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.editCoordinate != this.props.editCoordinate && this.isEditImgDivFlag) {
            this.trimEditNodeLiCoordinate(nextProps);
        }
        if (nextProps.data != this.props.data) {
            this.initAddNodeComponent(nextProps);
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { isDrag, subNode, init } = this.props;
        const { nodeStyle, isShowNodeMovePoint, imgData, nodeData, settingNodeModalVisible, SettingSummaryNodeModal, zIndex } = this.state;
        return (
            subNode != nextProps.subNode ||
            isDrag != nextProps.isDrag ||
            init != nextProps.init ||
            nodeStyle != nextState.nodeStyle ||
            isShowNodeMovePoint != nextState.isShowNodeMovePoint ||
            nodeData != nextState.nodeData ||
            settingNodeModalVisible != nextState.settingNodeModalVisible ||
            SettingSummaryNodeModal != nextState.SettingSummaryNodeModal ||
            imgData != nextState.imgData ||
            zIndex != nextState.zIndex
        );
    }

    initAddNodeComponent(nowProps) {
        const { data, init } = nowProps;
        if (data) {
            const nodeStyle = {
                left: data.left + init.x,
                top: data.top + init.y,
                width: data.width,
                height: data.height,
            };
            this.setState({
                nodeStyle: nodeStyle,
                nodeData: data.config,
                imgData: data.imageData,
            });
        }
    }

    handleSettingSubNodeClick() {
        const { onAddSubNode, parentId, subNode } = this.props;
        if (onAddSubNode) {
            onAddSubNode(subNode, parentId);
        }
    }

    handleViewSubNodeClick() {
        const { onAddSubNode, parentId, subNode } = this.props;
        if (onAddSubNode && subNode && subNode.length) {
            onAddSubNode(subNode, parentId);
        }
    }

    handleSettingSummaryNodeChange(values) {
        if (values) {
            this.setState({
                nodeData: values,
            });
        }
    }

    handleShowOrHideSettingNodeModal(visible) {
        this.setState({
            settingNodeModalVisible: visible,
        });
    }

    upLoadImg(imgData) {
        const { onChange, data, init } = this.props;
        if (onChange) {
            const { nodeStyle, nodeData } = this.state;
            const newData = {
                left: nodeStyle.left - init.x,
                top: nodeStyle.top - init.y,
                width: nodeStyle.width,
                height: nodeStyle.height,
                config: nodeData,
                imageData: imgData,
            };
            const editedData = Object.assign({}, data, newData);
            onChange(editedData, data.id);
        }
    }

    handleUploadImageClick(e) {
        const { repositories, setError } = this.props;
        let f = e.target.files[0];
        let ireg = /image\/.*/i;
        if (f.type.match(ireg)) {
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

    handleDeleteNowNodeModel(e) {
        e = e || window.event;
        const { data, onDelete } = this.props;
        e.preventDefault();
        e.stopPropagation();
        if (onDelete) {
            onDelete(data.id);
        }
    }

    handleSettingNowNodeModel() {
        this.setState({
            settingNodeModalVisible: true,
        });
    }

    handleNodeShowMovePoint() {
        const { isShowNodeMovePoint } = this.state;
        this.setState({
            isShowNodeMovePoint: !isShowNodeMovePoint,
        });
        const { onEditNode, data } = this.props;
        if (onEditNode) {
            onEditNode(data.id, false);
        }
    }

    handleComponentBlur() {
        const { isShowNodeMovePoint, settingNodeModalVisible } = this.state;
        if (isShowNodeMovePoint && !settingNodeModalVisible) {
            this.setState({
                isShowNodeMovePoint: false,
            });
        }
    }

    handleEditNodeByMouseDown(pointIndex, e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.isEditImgDivFlag = true;
        const { onEditNode, data } = this.props;
        if (onEditNode) {
            onEditNode(data.id, true);
        }
        this.setState({
            movePointIndex: pointIndex,
        });
    }

    handleNodeDragStart(e) {
        this.isEditImgDivFlag = false;
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.isDragImgFlag = true;
        const { nodeStyle } = this.state;
        let oldPageX = nodeStyle.left || 0;
        let oldPageY = nodeStyle.top || 0;
        this.setState({
            initNodeStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX,
            },
            zIndex: 10,
        });
        return false;
    }

    handleNodeDragEnd(e) {
        if (!this.isDragImgFlag) {
            return;
        }
        e = e || window.event;
        const { init, onChange, data } = this.props;
        const { initNodeStyle, nodeStyle, imgData, nodeData } = this.state;
        const moveToY = e.pageY - initNodeStyle.y > init.y ? e.pageY - initNodeStyle.y : nodeStyle.top;
        const moveToX = e.pageX - initNodeStyle.x > init.x ? e.pageX - initNodeStyle.x : nodeStyle.left;
        if (onChange) {
            const newData = {
                left: moveToX - init.x,
                top: moveToY - init.y,
                width: nodeStyle.width,
                height: nodeStyle.height,
                config: nodeData,
                imageData: imgData,
            };
            const editedData = Object.assign({}, data, newData);
            onChange(editedData, data.id);
        }
    }

    handleStopDragNode() {
        this.isDragImgFlag = false;
        this.setState({
            zIndex: null,
        });
    }

    trimEditNodeLiCoordinate(nowProps) {
        const { editCoordinate, onChange, data, init } = nowProps;
        const { movePointIndex, nodeStyle, imgData, nodeData } = this.state;
        let movePointStyle = null;
        if (editCoordinate) {
            let divWidth = editCoordinate.x - nodeStyle.left;
            let divHeight = editCoordinate.y - nodeStyle.top;
            if (movePointIndex == 1) {
                movePointStyle = {
                    top: editCoordinate.y,
                    left: editCoordinate.x,
                    width: nodeStyle.width - divWidth,
                    height: nodeStyle.height - divHeight,
                };
            } else if (movePointIndex == 2) {
                movePointStyle = {
                    top: editCoordinate.y,
                    left: nodeStyle.left,
                    width: nodeStyle.width,
                    height: nodeStyle.height - divHeight,
                };
            } else if (movePointIndex == 3) {
                movePointStyle = {
                    top: editCoordinate.y,
                    left: nodeStyle.left,
                    width: divWidth,
                    height: nodeStyle.height - divHeight,
                };
            } else if (movePointIndex == 4) {
                movePointStyle = {
                    top: nodeStyle.top,
                    left: editCoordinate.x,
                    width: nodeStyle.width - divWidth,
                    height: nodeStyle.height,
                };
            } else if (movePointIndex == 5) {
                movePointStyle = {
                    top: nodeStyle.top,
                    left: nodeStyle.left,
                    width: divWidth,
                    height: nodeStyle.height,
                };
            } else if (movePointIndex == 6) {
                movePointStyle = {
                    top: nodeStyle.top,
                    left: editCoordinate.x,
                    width: nodeStyle.width - divWidth,
                    height: divHeight,
                };
            } else if (movePointIndex == 7) {
                movePointStyle = {
                    top: nodeStyle.top,
                    left: nodeStyle.left,
                    width: nodeStyle.width,
                    height: divHeight,
                };
            } else if (movePointIndex == 8) {
                movePointStyle = {
                    top: nodeStyle.top,
                    left: nodeStyle.left,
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
                    config: nodeData,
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
            outline: 'none',
            textAlign: 'center',
            lineHeight: heightValue + 'px',
            top: topValue + 'px',
            left: leftValue + 'px',
            width: widthValue + 'px',
            height: heightValue + 'px',
            border: '1px solid #d9d9d9',
        };
    }
}

export default reduxUtility.connectComponent({
    component: AddNodeBox,
    stateProps: ['lang', 'repositories'],
    actionProps: ['setError'],
});
