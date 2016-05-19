/**
 * Created by benyue.liu on 2016/5/19.
 */
import React, {Component} from 'react';
import {Row,Col,Form,Input,DatePicker,Button,InputNumber,Checkbox,message} from 'antd';

const createForm = Form.create;
const FormItem = Form.Item;

class QuerySamples extends Component {

     render(){
         let {lang,dateDisabled,carBodyCodeDisabled,sampleValueDisabled} = this.props;
         const { getFieldProps } = this.props.form;
         const formItemLayout = {
             labelCol: { span: 1 },
             wrapperCol: { span: 21,offset:1}
         };

         return (
             <Form form={this.props.form} horizontal onSubmit={this.handleSubmit.bind(this)} style={{margin:'1em'}}>
                 <Row type='flex' justify='start'>
                     <Col span='5'>
                         <FormItem {...formItemLayout} label={lang.from} inline>
                             <DatePicker showTime {...getFieldProps('measuredAtFrom')} format="yyyy/MM/dd HH:mm:ss" disabled={!dateDisabled}/>
                         </FormItem>
                         <FormItem {...formItemLayout} label={lang.goTo}>
                             <DatePicker showTime {...getFieldProps('measuredAtTo')} format="yyyy/MM/dd HH:mm:ss" disabled={!dateDisabled}/>
                         </FormItem>
                     </Col>
                     <Col span='5'>
                         <FormItem wrapperCol={{span: 16}}>
                             <Input type="text" {...getFieldProps('codes',{initialValue:''})} disabled={!carBodyCodeDisabled}/>
                         </FormItem>
                     </Col>
                     <Col span='5'>
                         <FormItem  labelCol={{span:2}} wrapperCol= {{span: 16}} label={lang.nearest}>
                             <InputNumber {...getFieldProps('limit',{initialValue:50})} disabled={!sampleValueDisabled}/>
                             {lang.samplesEnd}
                         </FormItem>
                     </Col>
                     <Col span='2'>
                         <Button type="primary" htmlType="submit">{lang.query}</Button>
                     </Col>
                 </Row>
             </Form>
         )
     }

    handleSubmit(event){
        event.preventDefault();
        this.props.form.validateFields((errors, values) => {
            this.props.onQuery(values);
        });
    }
}
QuerySamples = createForm()(QuerySamples);

module.exports = QuerySamples;