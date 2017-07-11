import React, {Component} from 'react';
import {
        Form,
        Input,
    } from 'antd';

import * as objectUtility from '../utilities/objectUtility'

const FormItem = Form.Item;

class BindableForm extends Component {
    render() {
        const {data, form, items, layout} = this.props;
        return (
            <Form horizontal onSubmit={this.handleFormSubmit.bind(this)}>
                {
                    items.map(item => {
                        let {id, fieldName, itemLayout, fieldOptionsMapper, controlPropsMapper, controlValueMapper} = item;
                        if (!itemLayout) {
                            itemLayout = layout;
                        }

                        let ControlType = item.controlType || Input;

                        let fieldValue;
                        if (controlValueMapper) {
                            fieldValue = controlValueMapper(data);
                        } else {
                            fieldValue = objectUtility.getValue(data, id || fieldName);
                        }

                        let fieldOptions = {
                            initialValue: fieldValue,
                        };

                        if(item.valuePropName){
                            fieldOptions.valuePropName = item.valuePropName;
                        }

                        if(item.trigger){
                            fieldOptions.trigger = item.trigger;
                        }

                        if(item.rules){
                            fieldOptions.rules = item.rules;
                        }

                        if (fieldOptionsMapper) {
                            fieldOptions = fieldOptionsMapper(fieldOptions, data);
                        }

                        var controlProps = {};
                        if (controlPropsMapper) {
                            controlProps = controlPropsMapper(controlProps, data);
                        }

                        if (item.controlChildren) {
                            controlProps.children = item.controlChildren;
                        }

                        return (
                            <FormItem key={item.id} required={item.required} label={item.label} labelCol={{span: itemLayout.labelSpan}} wrapperCol={{span: itemLayout.wrapperSpan, offset: 1}}>
                                {item.itemBefore ? <span className="v-form-item-before">{item.itemBefore}</span> : ''}
                                {form.getFieldDecorator(item.id, fieldOptions)(
                                    <ControlType {...controlProps}/>
                                )}
                                {item.itemAfter ? <span className="v-form-item-after">{item.itemAfter}</span> : ''}
                            </FormItem>
                        )
                    })
                }
                {
                    this.renderFormActions()
                }
            </Form>
        )
    }

    renderFormActions() {
        const {actions, layout} = this.props;
        if (!actions || !actions.length) {
            return null;
        }

        return (
            <FormItem wrapperCol={{span: layout.wrapperSpan, offset: layout.labelSpan + 1}}>
                {actions}
            </FormItem>
        )
    }

    handleFormSubmit(e) {
        e.preventDefault();
        const {form,onSubmitData,data} = this.props;
        form.validateFields((errors, values) => {
            onSubmitData && onSubmitData(values, data);
        });
    }
}


class VForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            bindedForm : Form.create({
                onFieldsChange: this.__hFormFieldsChange.bind(this)
            })(BindableForm)
        };
    }

    render() {
        let {data, items, actions, layout} = this.props;

        if (!data) {
            data = {};
        }

        if (!items) {
            items = [];
        }

        if (!layout) {
            layout = {
                labelSpan: 7,
                wrapperSpan: 16,
            };
        }

        let BindedForm = this.state.bindedForm;

        return (
            <BindedForm data={data} items={items} actions={actions} layout={layout} onSubmitData={this.props.onSubmitData}>
            </BindedForm>
        );
    }

    componentWillReceiveProps(nextProps) {
        if (this.props.data != nextProps.data) {
            this.setState({
                bindedForm: Form.create({
                    onFieldsChange: this.__hFormFieldsChange.bind(this)
                })(BindableForm)
            });
        }
    }

    __hFormFieldsChange(props, fields) {
        let changedData = {};
        for (let key in fields) {
            if (fields.hasOwnProperty(key)) {
                let changedField = fields[key];
                changedData[key] = changedField.value;
            }
        }
        const {onChangeData,data} = this.props;
        onChangeData && onChangeData(changedData, data);
    }
}

export default VForm;