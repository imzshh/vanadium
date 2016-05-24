/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,TimePicker,Input,Select,Row,Col} from 'antd';
import VForm from '../components/VForm';

import {saveSystemSettings} from '../apis/systemSettingApi';

class ShiftForm extends Component {

    render(){
        let {lang,shiftKey} = this.props;
        let items = [];
        switch(shiftKey){
            case 'one':
                items = [{
                    id: 'beginTimeOne',
                    label: lang.beginTime,
                    controlType: TimePicker
                },
                {
                    id: 'nameOne',
                    label: lang.shiftOneName
                }];
                break;
            case 'two':
                items = [{
                    id: 'beginTimeOne',
                    label: lang.beginTime,
                    controlType: TimePicker
                },
                {
                    id: 'nameOne',
                    label: lang.shiftOneName
                },{
                    id: 'beginTimeTwo',
                    label: lang.beginTime,
                    controlType: TimePicker
                },
                {
                    id: 'nameTwo',
                    label: lang.shiftTwoName
                }];
                break;
            case 'three':
                items = [{
                    id: 'beginTimeOne',
                    label: lang.beginTime,
                    controlType: TimePicker
                },
                {
                    id: 'nameOne',
                    label: lang.shiftOneName
                },{
                    id: 'beginTimeTwo',
                    label: lang.beginTime,
                    controlType: TimePicker
                },
                {
                    id: 'nameTwo',
                    label: lang.shiftTwoName
                },{
                    id: 'beginTimeThree',
                    label: lang.beginTime,
                    controlType: TimePicker
                },
                {
                    id: 'nameThree',
                    label: lang.shiftThreeName
                }];
                break;
        }
        let data = {
            beginTimeOne:'00:00:00',
            beginTimeTwo:'00:00:00',
            beginTimeThree:'00:00:00',
            nameOne:'',
            nameTwo:'',
            nameThree:''
        };

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];
        return (
            <VForm items={items} actions={actions} data={data} onSubmitData={this.props.onSubmitData}></VForm>
        )
    }
}

class ShiftManagementPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            shiftKey:'one'
        };
    }

    render(){
        let {lang,systemSettings} = this.props;
        console.log(systemSettings);
        let {shiftKey} = this.state;
        return (
            <div>
                <div className="v-breadcrumb-bar">{lang.shiftManagement}</div>
                <label>{lang.shiftSelect}</label>
                <Select defaultValue={shiftKey} onChange={this.handleChange.bind(this)}>
                    <Option value="one">{lang.shiftOne}</Option>
                    <Option value="two">{lang.shiftTwo}</Option>
                    <Option value="three">{lang.shiftThree}</Option>
                </Select>
                <ShiftForm lang={lang} shiftKey={shiftKey} onSubmitData={this.onSubmitData.bind(this)}></ShiftForm>
            </div>
        )
    }

    componentWillMount(){
        this.props.listSystemSettingRequest();
    }

    onSubmitData(formData, originData){
        let {shiftKey} = this.state;
        let shiftSettings = [];
        switch(shiftKey){
            case 'one':
                shiftSettings = [{
                    beginTime:formData.beginTimeOne,
                    name:formData.nameOne
                }];
                break;
            case 'two':
                shiftSettings = [{
                    beginTime:formData.beginTimeOne,
                    name:formData.nameOne
                },{
                    beginTime:formData.beginTimeTwo,
                    name:formData.nameTwo
                }];
                break;
            case 'three':
                shiftSettings = [{
                    beginTime:formData.beginTimeOne,
                    name:formData.nameOne
                },{
                    beginTime:formData.beginTimeTwo,
                    name:formData.nameTwo
                },{
                    beginTime:formData.beginTimeThree,
                    name:formData.nameThree
                }];
                break;
        }
        shiftSettings = JSON.stringify(shiftSettings);
        saveSystemSettings({shift_settings:shiftSettings}).then(({response,body}) => {
            let {lang} = this.props;
            message.success(lang.saveSuccess);
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleChange(value){
        this.setState({
            shiftKey:value
        });
    }
}

export default reduxUtility.connectComponent({
    component: ShiftManagementPage,
    stateProps: [
        'lang',
        'systemSettings'
    ],
    actionProps: [
        'setError',
        'listSystemSettingRequest'
    ]
});