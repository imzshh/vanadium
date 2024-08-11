/**
 * Created by benyue.liu on 2017/5/5.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Icon, Modal, DatePicker, Select, Slider, Switch, Form, Input, InputNumber, message } from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;
import moment from 'moment';
import ModalControl from '../components/ModalControl';
import ColorFormControl from './formItem/ColorFormControl';

class AddFormItemModal extends Component {
    constructor(props) {
        super(props);
        const { item } = props;
        const { label, name, valueSource, controlType, sourceFieldName, value, editableInViewMode } = item || {};
        this.state = {
            label: label || '',
            name: name || '',
            valueSource: valueSource || 'specified',
            controlType: controlType || 'string',
            sourceFieldName: sourceFieldName || '',
            sourceFieldValue: value || '',
            editableInViewMode: editableInViewMode || false,
        };
    }

    render() {
        const { visible, lang, level, reportAttributes, pageAttributes } = this.props;
        const { label, name, valueSource, controlType, editableInViewMode, sourceFieldName, sourceFieldValue } = this.state;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 16 },
        };
        let valueSourceList = [
            {
                name: lang.manualSetting,
                value: 'specified',
            },
            {
                name: lang.urlParams,
                value: 'queryString',
            },
            {
                name: lang.pageAttribute,
                value: 'pageAttribute',
            },
            {
                name: lang.reportAttribute,
                value: 'reportAttribute',
            },
        ];
        if (level == 'report') {
            valueSourceList = [
                {
                    name: lang.manualSetting,
                    value: 'specified',
                },
                {
                    name: lang.urlParams,
                    value: 'queryString',
                },
            ];
        } else if (level == 'page') {
            valueSourceList = [
                {
                    name: lang.manualSetting,
                    value: 'specified',
                },
                {
                    name: lang.urlParams,
                    value: 'queryString',
                },
                {
                    name: lang.reportAttribute,
                    value: 'reportAttribute',
                },
            ];
        }
        const controlTypeList = [
            {
                name: lang.color,
                value: 'color',
            },
            {
                name: lang.dateType,
                value: 'dateTime',
            },
            {
                name: lang.number,
                value: 'number',
            },
            {
                name: lang.stringType,
                value: 'string',
            },
        ];
        let sourceFieldNameList = null;
        let sourceFieldNameLabel = lang.value;
        if (valueSource == 'reportAttribute') {
            sourceFieldNameList = reportAttributes;
            sourceFieldNameLabel = lang.reportAttribute;
        } else if (valueSource == 'pageAttribute') {
            sourceFieldNameList = pageAttributes;
            sourceFieldNameLabel = lang.pageAttribute;
        } else if (valueSource == 'queryString') {
            sourceFieldNameLabel = lang.argumentName;
        }
        const sourceField = !valueSource || valueSource == 'specified' ? sourceFieldValue : sourceFieldName;
        let sourceFieldFormItem = <Input value={sourceField} onChange={this.handleSourceFieldNameInputChange.bind(this)} />;
        if (valueSource == 'reportAttribute' || valueSource == 'pageAttribute') {
            const selectOptions = [];
            sourceFieldNameList &&
                Object.keys(sourceFieldNameList).forEach((itemKey, index) => {
                    const item = sourceFieldNameList[itemKey];
                    if (item.controlType == controlType) {
                        selectOptions.push(
                            <Option value={item.name} key={index}>
                                {item.label}
                            </Option>,
                        );
                    }
                });
            sourceFieldFormItem = (
                <Select value={sourceFieldName} onChange={this.handleSourceFieldNameSelectChange.bind(this)}>
                    {selectOptions}
                </Select>
            );
        } else if (valueSource == 'specified') {
            if (controlType == 'dateTime') {
                sourceFieldFormItem = (
                    <DatePicker
                        value={sourceField ? moment(sourceField, 'YYYY-MM-DD HH:mm:ss') : null}
                        format="YYYY-MM-DD HH:mm:ss"
                        onChange={this.handleSourceFieldNameDateChange.bind(this)}
                    />
                );
            } else if (controlType == 'color') {
                sourceFieldFormItem = <ColorFormControl value={sourceField} onChange={this.handleSourceFieldNameColorChange.bind(this)} />;
            } else if (controlType == 'number') {
                sourceFieldFormItem = <InputNumber value={sourceField} onChange={this.handleSourceFieldNameNumberChange.bind(this)} />;
            }
        }
        return (
            <ModalControl visible={visible} title={lang.formItem} onOk={this.handleSureFormItemSet.bind(this)} onCancel={this.handleCancelModal.bind(this)}>
                <Form horizontal style={{ marginTop: 8 }}>
                    <FormItem {...formItemLayout} label={lang.title} required={true}>
                        <Input value={label} onChange={this.handleLabelChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.attributeName} required={true}>
                        <Input value={name} onChange={this.handleNameChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.valueType} required={true}>
                        <Select value={controlType} onChange={this.handleControlTypeChange.bind(this)}>
                            {controlTypeList &&
                                controlTypeList.map((item, index) => {
                                    return (
                                        <Option value={item.value} key={index}>
                                            {item.name}
                                        </Option>
                                    );
                                })}
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.valueSource} required={true}>
                        <Select value={valueSource} onChange={this.handleValueSourceChange.bind(this)}>
                            {valueSourceList &&
                                valueSourceList.map((item, index) => {
                                    return (
                                        <Option value={item.value} key={index}>
                                            {item.name}
                                        </Option>
                                    );
                                })}
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={sourceFieldNameLabel} required={true}>
                        {sourceFieldFormItem}
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.editableInViewMode} required={true}>
                        <Switch checked={editableInViewMode} onChange={this.handleEditableInViewModeChange.bind(this)} />
                    </FormItem>
                </Form>
            </ModalControl>
        );
    }

    handleSureFormItemSet() {
        const { onSure, lang, formItems, item } = this.props;
        const { label, name, valueSource, controlType, editableInViewMode, sourceFieldName, sourceFieldValue } = this.state;
        const values = { label, name, valueSource, controlType, editableInViewMode, sourceFieldName, value: sourceFieldValue, isUserDefined: true };
        if (controlType == 'dateTime') {
            values.controlProps = {
                format: 'YYYY-MM-DD HH:mm:ss',
            };
        }
        if (!label) {
            message.error(lang.titleNotNull);
            return false;
        }
        if (!name) {
            message.error(lang.attributeNameNotNull);
            return false;
        }
        if (valueSource == 'queryString' && !sourceFieldName) {
            message.error(lang.fieldNameNotNull);
            return false;
        }
        const items = formItems ? Object.assign({}, formItems) : {};
        let isExistName = false;
        items &&
            Object.keys(items).forEach((key, index) => {
                const formItem = formItems[key];
                if (formItem.name == name) {
                    if (item) {
                        items[key] = Object.assign({}, formItem, values);
                    } else {
                        isExistName = true;
                    }
                }
            });
        if (!item) {
            if (isExistName) {
                message.error(lang.existField);
                return false;
            } else {
                items[name] = values;
            }
        }
        onSure && onSure(items);
    }

    handleCancelModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    handleLabelChange(e) {
        this.setState({
            label: e.target.value,
        });
    }

    handleNameChange(e) {
        this.setState({
            name: e.target.value,
        });
    }

    handleSourceFieldNameColorChange(value) {
        this.setState({
            sourceFieldValue: value,
        });
    }

    handleSourceFieldNameDateChange(date, dateString) {
        this.setState({
            sourceFieldValue: dateString,
        });
    }

    handleSourceFieldNameNumberChange(value) {
        this.setState({
            sourceFieldValue: value,
        });
    }

    handleSourceFieldNameInputChange(e) {
        const { valueSource } = this.state;
        if (!valueSource || valueSource == 'specified') {
            this.setState({
                sourceFieldValue: e.target.value,
            });
        } else {
            this.setState({
                sourceFieldName: e.target.value,
            });
        }
    }

    handleSourceFieldNameSelectChange(value) {
        this.setState({
            sourceFieldName: value,
        });
    }

    handleControlTypeChange(value) {
        this.setState({
            controlType: value,
            sourceFieldValue: '',
        });
    }

    handleValueSourceChange(value) {
        this.setState({
            valueSource: value,
            sourceFieldValue: '',
        });
    }

    handleEditableInViewModeChange(checked) {
        this.setState({
            editableInViewMode: checked,
        });
    }
}

export default reduxUtility.connectComponent({
    component: AddFormItemModal,
    stateProps: ['lang'],
    actionProps: [],
});
