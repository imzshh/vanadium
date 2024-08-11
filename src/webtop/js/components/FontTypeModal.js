/**
 * Created by benyue.liu on 2016/8/25.
 */
import React, { Component } from 'react';
import VColor from '../utilities/VColor';
import * as reduxUtility from '../utilities/reduxUtility';
import * as fontUtility from '../utilities/fontUtility';

import ModalControl from './ModalControl';
import { Modal, Select, Checkbox, Form } from 'antd';
const Option = Select.Option;
const fontFamilyList = fontUtility.fontFamilies;
const fontSizeList = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
const fontStyleList = fontUtility.fontStyles;

class FontTypeModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            deleteLineChecked: false,
            underLineChecked: false,
            colorValue: [0, 0, 0],
            fontFamily: 'normal',
            fontSize: 10,
            fontStyle: 0,
            familyName: '默认',
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { deleteLineChecked, underLineChecked, fontFamily, fontSize, fontStyle, colorValue } = this.state;
        let color = `rgb(${colorValue[0]},${colorValue[1]},${colorValue[2]})`;
        const lineColor = VColor.parseColorHex(color);
        let familyMenu = [],
            fontSizeMenu = [],
            fontStyleMenu = [];
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 8, offset: 1 },
        };
        fontFamilyList.forEach((family, index) => {
            let familyStyle = {
                fontFamily: family.value,
            };
            let familyItem = (
                <Option key={index} value={family.value} name={family.name}>
                    <span style={familyStyle}>{family.name}</span>
                </Option>
            );
            familyMenu.push(familyItem);
        });
        fontSizeList.forEach((size, index) => {
            let fontSizeStyle = {
                fontSize: size,
            };
            const fontSizeValue = size ? size + '' : '';
            let fontSizeItem = (
                <Option key={size} value={fontSizeValue} name={size}>
                    <span style={fontSizeStyle}>{size}</span>
                </Option>
            );
            fontSizeMenu.push(fontSizeItem);
        });
        fontStyleList.forEach((style, index) => {
            let newFontStyle = fontUtility.trimFontType(style.value);
            const fontValue = style.value ? style.value + '' : '0';
            let fontStyleItem = (
                <Option key={style.value} value={fontValue} name={style.name}>
                    <span style={newFontStyle}>{style.name}</span>
                </Option>
            );
            fontStyleMenu.push(fontStyleItem);
        });
        let fontType = fontUtility.trimFontStyle(fontStyle);
        fontType.color = lineColor;
        fontType.fontFamily = fontFamily;
        fontType.fontSize = fontSize ? parseInt(fontSize, 10) : 'inherit';
        let fontStyleValue = 0;
        if ((fontStyle & 1) == 1) {
            fontStyleValue = 1;
            if ((fontStyle & 2) == 2) {
                fontStyleValue = 3;
            }
        } else if ((fontStyle & 2) == 2) {
            fontStyleValue = 2;
        }
        return (
            <ModalControl maskClosable={false} title={lang.fontType} visible={visible} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.fontColor}>
                            <input
                                className="ant-input"
                                value={lineColor}
                                type="color"
                                style={{ width: '120px' }}
                                onChange={this.handleLineColorChange.bind(this)}
                            />
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.fontFamily}>
                            <Select
                                value={fontFamily}
                                onChange={this.handleSelectFamilyChange.bind(this)}
                                style={{ width: '120px' }}
                                showSearch
                                filterOption={(input, option) => option.props.name.indexOf(input) >= 0}
                                optionFilterProp="children"
                                notFoundContent={lang.noSearchedData}
                            >
                                {familyMenu}
                            </Select>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.fontSize}>
                            <Select
                                value={fontSize + ''}
                                onChange={this.handleSelectFontSizeChange.bind(this)}
                                style={{ width: '120px' }}
                                showSearch
                                filterOption={(input, option) => option.props.name.indexOf(input) >= 0}
                                optionFilterProp="children"
                                notFoundContent={lang.noSearchedData}
                            >
                                {fontSizeMenu}
                            </Select>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.fontType}>
                            <Select
                                value={fontStyleValue + ''}
                                onChange={this.handleSelectFontStyleChange.bind(this)}
                                style={{ width: '120px' }}
                                showSearch
                                filterOption={(input, option) => option.props.name.indexOf(input) >= 0}
                                optionFilterProp="children"
                                notFoundContent={lang.noSearchedData}
                            >
                                {fontStyleMenu}
                            </Select>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.fontResult}>
                            <Checkbox checked={deleteLineChecked} onChange={this.handleDeleteLineChange.bind(this)}>
                                {lang.deleteLine}
                            </Checkbox>
                            <br />
                            <Checkbox checked={underLineChecked} onChange={this.handleUnderLineChange.bind(this)}>
                                {lang.underline}
                            </Checkbox>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.example}>
                            <div style={fontType}>{lang.fontType}</div>
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        this.initFontStyle(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.data != this.props.data) {
            this.initFontStyle(nextProps);
        }
    }

    initFontStyle(nowtProps) {
        const { data } = nowtProps;
        if (data) {
            let fontFamily = 'normal';
            fontFamilyList.forEach((list) => {
                if (list.name == data.fontName) {
                    fontFamily = list.value;
                }
            });
            const r = data.r || 0;
            const g = data.g || 0;
            const b = data.b || 0;
            const fontStyle = data.fontStyle || 0;
            this.setState({
                fontFamily: fontFamily,
                familyName: data.fontName,
                colorValue: [r, g, b],
                fontSize: data.fontSize || 10,
                fontStyle: data.fontStyle || 0,
                deleteLineChecked: fontStyle & 8 ? true : false,
                underLineChecked: fontStyle & 4 ? true : false,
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

    settingFontStyle(style) {
        const { fontStyle } = this.state;
        let newFontStyle = 0;
        if (style & fontStyle) {
            newFontStyle = style ^ fontStyle;
        } else {
            newFontStyle = style | fontStyle;
        }
        this.setState({
            fontStyle: newFontStyle,
        });
    }

    handleSelectFamilyChange(value) {
        this.setState({
            fontFamily: value,
        });
        fontFamilyList.forEach((family) => {
            if (family.value == value) {
                this.setState({
                    familyName: family.name,
                });
            }
        });
    }

    handleSelectFontSizeChange(value) {
        this.setState({
            fontSize: value,
        });
    }

    handleSelectFontStyleChange(value) {
        if (parseInt(value, 10) > 3) {
            this.settingFontStyle(parseInt(value, 10));
        } else {
            this.setState({
                fontStyle: parseInt(value, 10),
            });
        }
    }

    handleDeleteLineChange(e) {
        this.settingFontStyle(8);
        this.setState({
            deleteLineChecked: e.target.checked,
        });
    }

    handleUnderLineChange(e) {
        this.settingFontStyle(4);
        this.setState({
            underLineChecked: e.target.checked,
        });
    }

    handleOk() {
        const { onChange, onShowModal } = this.props;
        const { familyName, fontSize, fontStyle, colorValue } = this.state;
        if (onChange) {
            let fontType = {
                fontName: familyName,
                fontSize: fontSize ? parseInt(fontSize, 10) : 'inherit',
                fontStyle: parseInt(fontStyle, 10),
                r: colorValue[0],
                g: colorValue[1],
                b: colorValue[2],
            };
            onChange(fontType);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: FontTypeModal,
    stateProps: ['lang'],
    actionProps: [],
});
