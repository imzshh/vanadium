/**
 * Created by benyue.liu on 2017/4/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon,DatePicker,Select,Slider,Form,InputNumber} from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;
import moment from 'moment';

class ReportSetFormControl extends Component {

    render(){
        const {value,lang} = this.props;
        const {startTime,endTime,paperType,zoom} = value || {};
        const formItemLayout = {
            labelCol: {span: 6},
            wrapperCol: {span: 17},
        };
        const marks = {
            50: '50%',
            100: '100%',
            150: '150%',
            200: '200%',
        };
        const formatValue = 'YYYY-MM-DD HH:mm:ss';
        return (
            <Form horizontal style={{marginTop: 8}}>
                <FormItem {...formItemLayout} label={lang.startTime}>
                    <DatePicker value={startTime ? moment(startTime || '',formatValue) : null} format={formatValue}
                                onChange={this.handleListenStartTimeChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.endTime}>
                    <DatePicker value={endTime ? moment(endTime || '',formatValue) : null} format={formatValue}
                                onChange={this.handleListenEndTimeChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.paperType}>
                    <Select defaultValue={'a4'} value={paperType} onChange={this.handlePaperTypeChange.bind(this)}>
                        <Option value={'a4'}>A4</Option>
                        <Option value={'auto'}>{lang.userDefined}</Option>
                    </Select>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.zoomRate} style={{height: 50}}>
                    <Slider marks={marks} min={50} max={200} included={false} value={zoom ? zoom*100 : 100}
                            onChange={this.handleSetCanvasZoom.bind(this)}/>
                </FormItem>
            </Form>
        )
    }

    handleListenStartTimeChange(date,dataString){
        this.listenFormChange({startTime: dataString});
    }

    handleListenEndTimeChange(date,dataString){
        this.listenFormChange({endTime: dataString});
    }

    handlePaperTypeChange(value){
        this.listenFormChange({paperType: value});
    }

    handleSetCanvasZoom(value){
        value && this.listenFormChange({zoom: value/100});
    }

    listenFormChange(vl){
        const {value,onChange} = this.props;
        if(value){
            vl = Object.assign({},value,vl);
        }
        onChange && onChange(vl);
    }
}

export default reduxUtility.connectComponent({
    component: ReportSetFormControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});