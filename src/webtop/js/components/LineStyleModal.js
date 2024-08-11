/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, { Component } from 'react';
import VColor from '../utilities/VColor';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Form, Select, InputNumber, Modal } from 'antd';
const Option = Select.Option;

class LineStyleModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            width: 2,
            type: 'solid',
            colorValue: [0, 0, 0],
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { width, type, colorValue } = this.state;
        let color = `rgb(${colorValue[0]},${colorValue[1]},${colorValue[2]})`;
        const lineColor = VColor.parseColorHex(color);
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12, offset: 1 },
        };
        const svgStyle = {
            position: 'relative',
            display: 'inline-block',
            color: lineColor,
            top: 0,
            left: 0,
        };
        const lineStyle = {
            position: 'absolute',
            stroke: lineColor,
            strokeWidth: width || 1,
        };
        if (type == 'dashed') {
            lineStyle.strokeDasharray = '5,5';
        }
        return (
            <ModalControl
                maskClosable={false}
                title={lang.settingLine}
                visible={visible}
                onOk={this.handleSettingLineOk.bind(this)}
                onCancel={this.handleSettingCancel.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.color}>
                            <input
                                className="ant-input"
                                type="color"
                                value={lineColor}
                                style={{ width: '78px' }}
                                onChange={this.handleLineColorChange.bind(this)}
                            />
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.lineWidth}>
                            <InputNumber value={width} onChange={this.handleLineWidthChange.bind(this)} />
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.lineType}>
                            <Select value={type} onChange={this.handleLineTypeChange.bind(this)} style={{ width: '78px' }}>
                                <Option value="solid">{lang.solidLine}</Option>
                                <Option value="dashed">{lang.dashedLine}</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.example}>
                            <svg width="252px" height="20px" style={svgStyle}>
                                <line x1="0" y1="16px" x2="78px" y2="16px" style={lineStyle}></line>
                            </svg>
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        this.initLineStyle(this.props);
    }

    initLineStyle(nowProps) {
        const { data } = nowProps;
        if (data) {
            const r = data.r || 0;
            const g = data.g || 0;
            const b = data.b || 0;
            this.setState({
                width: data.width || 2,
                type: data.type || 'solid',
                colorValue: [r, g, b],
            });
        }
    }

    handleLineColorChange(e) {
        const value = e.target.value;
        if (value) {
            this.setState({
                colorValue: VColor.parseColorRgb(value),
            });
        }
    }

    handleLineWidthChange(value) {
        this.setState({
            width: value,
        });
    }

    handleLineTypeChange(value) {
        this.setState({
            type: value,
        });
    }

    handleSettingLineOk() {
        const { onShowModal, onChange } = this.props;
        if (onChange) {
            const { width, type, colorValue } = this.state;
            const lineObj = {
                width: width,
                type: type,
                r: colorValue[0],
                g: colorValue[1],
                b: colorValue[2],
            };
            onChange(lineObj);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleSettingCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: LineStyleModal,
    stateProps: ['lang'],
    actionProps: [],
});
