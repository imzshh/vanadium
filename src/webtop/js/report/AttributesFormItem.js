/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CheckBoxFormControl from './formItem/CheckBoxFormControl';
import attributesItems from './formItem/index';
import SourceFieldNameFormControl from './formItem/SourceFieldNameFormControl';
import ValueSourceFormControl from './formItem/ValueSourceFormControl';
import TextboxFormControl from './formItem/TextboxFormControl';
import FontAwesome from '../components/FontAwesome';
import { Icon, Form } from 'antd';
const FormItem = Form.Item;

class AttributesFormItem extends Component {
    constructor(props) {
        super(props);
        const { valueSource } = props.formItem || {};
        this.state = {
            isShowBindValueSourceBox: false,
            checkedValueSource: valueSource && valueSource != 'specified',
        };
    }

    render() {
        const { formItem, reportAttributes, pageAttributes, state, level, params, lang } = this.props;
        const { isShowBindValueSourceBox, checkedValueSource } = this.state;
        const { controlType, value, label, name, controlProps = {}, sourceFieldName, valueSource, isUserDefined, bindable } = formItem || {};
        let ComponentItem = controlType && attributesItems[controlType];
        if (!ComponentItem) {
            return null;
        }
        if (controlProps) {
            controlProps.params = controlProps.params ? Object.assign({}, controlProps.params, params) : params;
        }
        let valueSourceBox = '';
        if (isShowBindValueSourceBox) {
            const valueSourceValue = !valueSource || valueSource == 'specified' ? '' : valueSource;
            valueSourceBox = (
                <div className="v-bind-Attributes-item">
                    <div className="v-bind-Attribute-checkbox">
                        <CheckBoxFormControl value={checkedValueSource} onChange={this.handleBindValueSourceChange.bind(this)} />
                    </div>
                    <div className="v-bind-Attribute-title">{lang.binding}</div>
                    <div className="v-bind-Attribute-source-form">
                        <ValueSourceFormControl
                            value={valueSourceValue}
                            disabled={!checkedValueSource}
                            type={level}
                            onChange={this.handleListenValueSourceValueChange.bind(this)}
                        />
                    </div>
                    <div className="v-bind-Attribute-field-form">
                        {valueSource == 'queryString' && state != 'view' ? (
                            <TextboxFormControl value={sourceFieldName} disabled={!checkedValueSource} onChange={this.handleListenFieldNameChange.bind(this)} />
                        ) : (
                            <SourceFieldNameFormControl
                                value={sourceFieldName}
                                reportAttributes={reportAttributes}
                                pageAttributes={pageAttributes}
                                valueType={controlType}
                                valueSource={valueSource}
                                disabled={!checkedValueSource}
                                onChange={this.handleListenSourceFieldNameChange.bind(this)}
                            />
                        )}
                    </div>
                </div>
            );
        }
        let editBtn = '';
        if ((!state || state == 'edit') && isUserDefined) {
            editBtn = (
                <div className="v-attribute-icon-wrapper">
                    <span className="v-report-icon-btn" onClick={() => this.handleEditFormItem(formItem)}>
                        <Icon type="edit" />
                    </span>
                    <span className="v-report-icon-btn" onClick={() => this.handleDeleteFormItem(formItem)}>
                        <Icon type="close-circle-o" />
                    </span>
                </div>
            );
        }
        let isShowIcon = !state || state == 'edit';
        let fontClassName = 'v-primary-color';
        if (!valueSource || valueSource == 'specified') {
            fontClassName = 'v-icon-display';
            controlProps.disabled = false;
        } else {
            controlProps.disabled = true;
        }
        let formItemValue = value;
        if (valueSource == 'queryString') {
            formItemValue = null;
        } else if (valueSource == 'reportAttribute' || valueSource == 'pageAttribute') {
            formItemValue = this.getBindValueSourceValue(valueSource, sourceFieldName);
        }
        return (
            <div className="v-position-relative">
                <div className={isShowIcon ? 'v-attributes-item' : 'v-view-attributes-item'}>
                    <div className="v-attribute-icon">
                        <div
                            onClick={this.handleTriggerBindingState.bind(this)}
                            className={bindable === false || name == 'zoom' || state == 'view' ? 'v-hide-div' : 'v-cursor-pointer'}
                        >
                            <div className={fontClassName}>
                                <FontAwesome type="link" />
                            </div>
                        </div>
                    </div>
                    <div className="v-attribute-label">
                        <div className="v-attribute-label-wrapper">{label}</div>
                    </div>
                    <div className="v-attribute-form">
                        <ComponentItem value={formItemValue} {...controlProps} onChange={this.handleListenFormItemValueChange.bind(this)} />
                    </div>
                </div>
                {valueSourceBox}
                {editBtn}
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { formItem, lang, reportAttributes, pageAttributes } = this.props;
        const { isShowBindValueSourceBox, checkedValueSource } = this.state;
        return (
            nextProps.formItem != formItem ||
            nextProps.lang != lang ||
            nextProps.reportAttributes != reportAttributes ||
            nextProps.pageAttributes != pageAttributes ||
            nextState.isShowBindValueSourceBox != isShowBindValueSourceBox ||
            nextState.checkedValueSource != checkedValueSource
        );
    }

    handleBindValueSourceChange() {
        const { onChange, formItem } = this.props;
        const { checkedValueSource } = this.state;
        let checked = checkedValueSource;
        this.setState(
            {
                checkedValueSource: !checkedValueSource,
            },
            () => {
                if (formItem && checked) {
                    const item = Object.assign({}, formItem, { sourceFieldName: '', valueSource: 'specified' });
                    onChange && onChange(item);
                }
            },
        );
    }

    getBindValueSourceValue(valueSource, sourceFieldName) {
        const { reportAttributes, pageAttributes } = this.props;
        let currentValue = null;
        if (valueSource == 'reportAttribute') {
            const reportItem = reportAttributes[sourceFieldName];
            if (reportItem) {
                currentValue = reportItem.value;
                if (reportItem.valueSource == 'queryString') {
                    currentValue = null;
                }
            } else {
                currentValue = null;
            }
        } else if (valueSource == 'pageAttribute') {
            const pageItem = pageAttributes[sourceFieldName];
            if (pageItem) {
                currentValue = pageItem.value;
                if (pageItem.valueSource == 'queryString') {
                    currentValue = null;
                } else if (pageItem.valueSource == 'reportAttribute') {
                    currentValue = this.getBindValueSourceValue(pageItem.valueSource, pageItem.sourceFieldName);
                }
            } else {
                currentValue = null;
            }
        }
        return currentValue;
    }

    handleTriggerBindingState() {
        const { isShowBindValueSourceBox } = this.state;
        this.setState({
            isShowBindValueSourceBox: !isShowBindValueSourceBox,
        });
    }

    handleListenFormItemValueChange(value, width, height) {
        const { onChange, formItem } = this.props;
        if (formItem) {
            const item = Object.assign({}, formItem, { value: value });
            onChange && onChange(item, width, height);
        }
    }

    handleListenValueSourceValueChange(valueSource) {
        const { onChange, formItem } = this.props;
        if (formItem) {
            const item = Object.assign({}, formItem, { valueSource: valueSource, sourceFieldName: '' });
            onChange && onChange(item);
        }
    }

    handleListenSourceFieldNameChange(fieldName) {
        const { onChange, formItem } = this.props;
        if (formItem) {
            const item = Object.assign({}, formItem, { sourceFieldName: fieldName });
            onChange && onChange(item);
        }
    }

    handleListenFieldNameChange(fieldName) {
        const { onChange, formItem } = this.props;
        if (formItem) {
            const item = Object.assign({}, formItem, { sourceFieldName: fieldName });
            onChange && onChange(item);
        }
    }

    handleEditFormItem() {
        const { onEdit, formItem } = this.props;
        onEdit && onEdit(formItem);
    }

    handleDeleteFormItem() {
        const { onDelete, formItem } = this.props;
        onDelete && onDelete(formItem);
    }
}

export default reduxUtility.connectComponent({
    component: AttributesFormItem,
    stateProps: ['lang'],
    actionProps: [],
});
