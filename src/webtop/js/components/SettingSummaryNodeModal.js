/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Input,InputNumber,DatePicker,Checkbox,Select,message} from 'antd';
const Option = Select.Option;

import SelectPartOrRegionModal from '../components/SelectPartOrRegionModal';

class SettingSummaryNodeModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectPartOrRegionModalVisible: false
        };
    }

    render(){
        const {lang,visible,data,shopId} = this.props;
        const { getFieldProps } = this.props.form;
        const {selectPartOrRegionModalVisible} = this.state;
        let statisticTypes = [],querySamplesOption = {},qualifiedChecked = false,cpChecked = false,cpkChecked = false,alarmCountChecked = false;
        if(data){
            statisticTypes = data.statisticTypes || [];
            querySamplesOption = data.querySamplesOption || {};
        }
        if(statisticTypes.indexOf('PercentageInTolerance') !== -1){
            qualifiedChecked = true;
        }
        if(statisticTypes.indexOf('CP') !== -1){
            cpChecked = true;
        }
        if(statisticTypes.indexOf('CPK') !== -1){
            cpkChecked = true;
        }
        if(statisticTypes.indexOf('AmountOfAlarmMetric') !== -1){
            alarmCountChecked = true;
        }
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 10 ,offset: 1 },
        };
        const checkboxStyle = {
            display: 'block'
        };
        const type = this.props.form.getFieldValue('targetType') || 'node';
        let btnDisabled = false;
        if(type == 'node'){
            btnDisabled = true;
        }
        return (
            <Modal title={lang.summarySetting} visible={visible} onOk={this.handleSummarySettingOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal form={this.props.form}>
                        <Form.Item {...formItemLayout} label={lang.summaryType}>
                            <Select {...getFieldProps('targetType',{initialValue: data.targetType || 'node'})}>
                                <Option value="node">{lang.node}</Option>
                                <Option value="part">{lang.part}</Option>
                                <Option value="region">{lang.region}</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={<div></div>}>
                            <Button style={{width: '210px'}} onClick={this.handleSelectPartOrRegionClick.bind(this)} disabled={btnDisabled}>{lang.selectPartOrRegion}</Button>
                            <SelectPartOrRegionModal visible={selectPartOrRegionModalVisible} shopId={shopId} onSelected={this.handleGetPartOrRegionData.bind(this)}
                                                     onShowModal={this.handleShowOrHideSelectPartOrRegionModal.bind(this)}/>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.title}>
                            <Input {...getFieldProps('title',{initialValue: data.title || ''})}/>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.statisticParams}>
                            <Checkbox style={checkboxStyle} {...getFieldProps('qualifiedChecked',{valuePropName: 'checked',initialValue: qualifiedChecked})}>{lang.percentageOfPass}</Checkbox>
                            <Checkbox style={checkboxStyle} {...getFieldProps('cpChecked',{valuePropName: 'checked',initialValue: cpChecked})}>CP</Checkbox>
                            <Checkbox style={checkboxStyle} {...getFieldProps('cpkChecked',{valuePropName: 'checked',initialValue: cpkChecked})}>CPK</Checkbox>
                            <Checkbox style={checkboxStyle} {...getFieldProps('alarmCountChecked',{valuePropName: 'checked',initialValue: alarmCountChecked})}>{lang.alarmCount}</Checkbox>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.startTime}>
                            <DatePicker style={{width: '210px'}} showTime {...getFieldProps('timeFrom',{initialValue: querySamplesOption.timeFrom || undefined})} format="yyyy-MM-dd HH:mm:ss"/>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.endTime}>
                            <DatePicker style={{width: '210px'}} showTime {...getFieldProps('timeTo',{initialValue: querySamplesOption.timeTo || undefined})} format="yyyy-MM-dd HH:mm:ss"/>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.carBodyCode}>
                            <Input type="text" {...getFieldProps('codes',{initialValue: querySamplesOption.codes})} style={{width: '210px'}}/>
                        </Form.Item>
                        <Form.Item  {...formItemLayout} label={lang.samplesCount}>
                            {lang.nearest}
                            <InputNumber style={{marginLeft:'5px',marginRight:'5px'}} {...getFieldProps('limit',{initialValue: querySamplesOption.limit})}/>
                            {lang.samplesEnd}
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    handleSelectPartOrRegionClick(){
        this.setState({
            selectPartOrRegionModalVisible: true
        });
    }

    handleShowOrHideSelectPartOrRegionModal(visible){
        this.setState({
            selectPartOrRegionModalVisible: visible
        });
    }

    handleGetPartOrRegionData(key){
        console.log(555,key);
        if(key){
            this.setState({
                targetId: key
            });
        }
    }

    handleSummarySettingOk(){
        const {onShowModal,onChange} = this.props;
        if(onChange){
            this.props.form.validateFields((errors, values) => {
               const options = this.trimSummaryFormValues(values);
                onChange(options);
            });
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSettingCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    trimSummaryFormValues(values){
        const statisticTypes = [];
        const options = {
            title: values.title,
            targetType: values.targetType,
            querySamplesOption: {
                timeFrom: values.timeFrom,
                timeTo: values.timeTo,
                limit: values.limit,
                codes: values.codes
            }
        };
        if(values.qualifiedChecked){
            statisticTypes.push('PercentageInTolerance');
        }
        if(values.CP){
            statisticTypes.push('CP');
        }
        if(values.CPK){
            statisticTypes.push('CPK');
        }
        if(values.AmountOfAlarmMetric){
            statisticTypes.push('AmountOfAlarmMetric');
        }
        options.statisticTypes = statisticTypes;
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: SettingSummaryNodeModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});