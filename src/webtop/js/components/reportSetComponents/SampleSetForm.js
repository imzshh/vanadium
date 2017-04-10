/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import DateTime from '../../utilities/DateTime';
import moment from 'moment';
import {InputNumber,message,Input,Icon,DatePicker,Form} from 'antd';
const createForm = Form.create;
const FormItem = Form.Item;

class SampleSetForm extends Component {

    render(){
        const {lang,data} = this.props;
        const { getFieldDecorator } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 15}
        };
        const dateFormat = "YYYY-MM-DD HH:mm:ss";
        return (
            <Form horizontal>
                <FormItem {...formItemLayout} label={lang.startTime}>
                    {getFieldDecorator('timeFrom',{initialValue: data.timeFrom ? moment(data.timeFrom || '',dateFormat) : null})(
                        <DatePicker showTime format={dateFormat}/>
                    )}
                </FormItem>
                <FormItem {...formItemLayout} label={lang.endTime}>
                    {getFieldDecorator('timeTo',{initialValue: data.timeTo ? moment(data.timeTo || '',dateFormat) : null})(
                        <DatePicker showTime format={dateFormat}/>
                    )}
                </FormItem>
                <FormItem {...formItemLayout} label={lang.carBodyCode}>
                    {getFieldDecorator('codes',{initialValue: data.codes || ''})(
                        <Input type="text" placeholder={lang.carBodyCode}/>
                    )}
                </FormItem>
                <FormItem  {...formItemLayout} label={lang.samplesCount}>
                    {lang.nearest}
                    {getFieldDecorator('limit',{initialValue: data.limit || ''})(
                        <InputNumber placeholder={lang.samplesCount} style={{marginLeft:'5px',marginRight:'5px'}}/>
                    )}
                    {lang.samplesEnd}
                </FormItem>
            </Form>
        )
    }
}

SampleSetForm = createForm()(SampleSetForm);

export default reduxUtility.connectComponent({
    component: SampleSetForm,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});