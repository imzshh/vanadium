/**
 * Created by benyue.liu on 2016/9/1.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Icon } from 'antd';
import SettingFixtureNameModal from '../components/SettingFixtureNameModal';

class AddFixtureBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            fixtureStyle: {
                top: 0,
                left: 0,
                width: 240,
                height: 105,
            },
            initStyle: {
                x: 0,
                y: 0,
            },
            stationCode: null,
            fixtureCode: null,
            zIndex: null,
            settingModalVisible: false,
            editFlag: false,
        };
    }

    render() {
        const { lang, stationId } = this.props;
        const { fixtureStyle, stationCode, fixtureCode, editFlag, settingModalVisible, zIndex } = this.state;
        const newStyle = this.trimDragDivStyle(fixtureStyle);
        let editLiStyle = 'v-hide-div';
        if (editFlag) {
            editLiStyle = 'v-edit-btn';
        }
        const subDivStyle = {
            position: 'absolute',
            cursor: 'move',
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
                draggable={true}
                className="v-fixture-summary-component"
                style={newStyle}
                tabIndex="1"
                onBlur={this.handleCancelEditFixture.bind(this)}
                onDragStart={this.handleFixtureBoxDragStart.bind(this)}
                onMouseMove={this.handleFixtureBoxDragEnd.bind(this)}
                onMouseUp={this.handleMouseUp.bind(this)}
            >
                <div style={subDivStyle} onClick={this.handleEditFixtureBoxClick.bind(this)}>
                    <div className="v-top">
                        <span className="v-text-overflow">
                            {lang.station}:{stationCode}
                        </span>
                        <span className="v-text-overflow">
                            {lang.benchmarkCode}:{fixtureCode}
                        </span>
                    </div>
                    <ul className="v-ul">
                        <li>{lang.arguments}</li>
                        <li>X</li>
                        <li>Y</li>
                        <li>Z</li>
                    </ul>
                </div>
                <ul className={editLiStyle}>
                    <li onClick={this.handleDeleteFixtureComponentClick.bind(this)}>
                        <Icon type="cross"></Icon>
                    </li>
                    <li onClick={this.handleSettingFixtureComponentClick.bind(this)}>
                        <Icon type="setting"></Icon>
                    </li>
                </ul>
                <SettingFixtureNameModal
                    stationId={stationId}
                    visible={settingModalVisible}
                    onShowModal={this.handleShowOrHideModal.bind(this)}
                    onChange={this.handleGetFixtureSettingValue.bind(this)}
                />
            </div>
        );
    }

    componentWillMount() {
        this.initFixtureComponent(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.data != this.props.data) {
            this.initFixtureComponent(nextProps);
        }
    }

    initFixtureComponent(nowProps) {
        const { data } = nowProps;
        if (data) {
            this.setState({
                fixtureStyle: {
                    top: data.top,
                    left: data.left,
                    width: data.width,
                    height: data.height,
                },
                fixtureCode: data.fixtureCode,
                stationCode: data.stationCode,
            });
        }
    }

    handleCancelEditFixture() {
        const { settingModalVisible, editFlag } = this.state;
        if (!settingModalVisible && editFlag) {
            this.setState({
                editFlag: false,
            });
        }
    }

    handleDeleteFixtureComponentClick(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        const { data, onDelete } = this.props;
        if (onDelete) {
            onDelete(data.id);
        }
    }

    handleGetFixtureSettingValue(obj) {
        this.setState({
            fixtureCode: obj.fixtureCode,
            stationCode: obj.stationCode,
        });
    }

    handleSettingFixtureComponentClick(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.setState({
            settingModalVisible: true,
        });
    }

    handleShowOrHideModal(visible) {
        this.setState({
            settingModalVisible: visible,
        });
    }

    handleFixtureBoxDragStart(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        this.isDragFixtureBoxFlag = true;
        const { fixtureStyle } = this.state;
        let oldPageX = fixtureStyle.left || 0;
        let oldPageY = fixtureStyle.top || 0;
        this.setState({
            initStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX,
            },
            zIndex: 10,
        });
        return false;
    }

    handleFixtureBoxDragEnd(e) {
        e = e || window.event;
        if (!this.isDragFixtureBoxFlag) {
            return;
        }
        const { initStyle, fixtureStyle, stationCode, fixtureCode } = this.state;
        const moveToY = e.pageY - initStyle.y > 0 ? e.pageY - initStyle.y : fixtureStyle.top;
        const moveToX = e.pageX - initStyle.x > 0 ? e.pageX - initStyle.x : fixtureStyle.left;
        const { onChange, data } = this.props;
        if (onChange) {
            let layoutObj = {
                top: moveToY,
                left: moveToX,
                width: fixtureStyle.width,
                height: fixtureStyle.height,
                stationCode: stationCode,
                fixtureCode: fixtureCode,
            };
            const editedData = Object.assign({}, data, layoutObj);
            onChange(editedData, data.id);
        }
    }

    handleMouseUp() {
        this.isDragFixtureBoxFlag = false;
        this.setState({
            zIndex: null,
        });
    }

    handleEditFixtureBoxClick() {
        const { editFlag } = this.state;
        this.setState({
            editFlag: !editFlag,
        });
    }

    trimDragDivStyle(style) {
        const topValue = style.top;
        const leftValue = style.left;
        const widthValue = style.width;
        const heightValue = style.height;
        return {
            position: 'absolute',
            outline: 'none',
            backgroundColor: '#ffffff',
            top: topValue + 'px',
            left: leftValue + 'px',
            width: widthValue + 'px',
            height: heightValue + 'px',
        };
    }
}

export default reduxUtility.connectComponent({
    component: AddFixtureBox,
    stateProps: ['lang'],
    actionProps: [],
});
