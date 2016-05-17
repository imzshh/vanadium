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
                        let {id, fieldName, itemLayout, fieldPropsMapper} = item;
                        if (!itemLayout) {
                            itemLayout = layout;
                        }

                        let ControlType = item.controlType || Input;

                        let fieldValue;
                        if (item.fieldValueMapper) {
                            fieldValue = item.fieldValueMapper(data);
                        } else {
                            fieldValue = objectUtility.getValue(data, id || fieldName);
                        }

                        let fieldProps = {
                            valuePropName: item.valuePropName,
                            trigger: item.trigger,
                            rules: item.rules,
                            initialValue: fieldValue,
                        };

                        fieldProps = form.getFieldProps(item.id, fieldProps);

                        if (fieldPropsMapper) {
                            fieldProps = fieldPropsMapper(fieldProps, data);
                        }

                        if (item.controlChildren) {
                            fieldProps.children = item.controlChildren;
                        }

                        return (
                            <FormItem key={item.id} required={item.required} label={item.label} labelCol={{span: itemLayout.labelSpan}} wrapperCol={{span: itemLayout.wrapperSpan, offset: 1}}>
                                <ControlType {...fieldProps}/>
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
        this.props.form.validateFields((errors, values) => {
            this.props.onSubmitData && this.props.onSubmitData(values);
        });
    }
}


class VForm extends Component {
    constructor() {
        super();

        this.state = {
            bindedForm : Form.create()(BindableForm)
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
            if (__DEV__) {
                console.log("New binded form created.");
            }

            this.setState({
                bindedForm: Form.create()(BindableForm)
            });
        }
    }
}

export default VForm;