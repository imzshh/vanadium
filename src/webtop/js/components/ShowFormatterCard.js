/**
 * Created by Administrator on 2016-6-29.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card, Form, Radio, message } from 'antd';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const FormItem = Form.Item;

class ShowFormatterCard extends Component {
    render() {
        const { lang, data } = this.props;
        let value = 'percentage';
        if (data) {
            value = data;
        }
        return (
            <Form inline>
                <FormItem>
                    <span style={{ fontSize: '12px' }}>{lang.showFormatter}: </span>
                    <RadioGroup value={value} onChange={this.handleShowTypeChanged.bind(this)} size="default">
                        <RadioButton key="percentage" value="percentage">
                            {lang.percentage}
                        </RadioButton>
                        <RadioButton key="number" value="number">
                            {lang.amount}
                        </RadioButton>
                    </RadioGroup>
                </FormItem>
            </Form>
        );
    }

    handleShowTypeChanged(e) {
        if (this.props.onChange) {
            this.props.onChange(e);
        }
    }
}

export default reduxUtility.connectComponent({
    component: ShowFormatterCard,
    stateProps: ['lang'],
    actionProps: [],
});
