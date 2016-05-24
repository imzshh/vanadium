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
        let {lang,shiftKey,shiftSetting} = this.props;
        let items = [{
            id: 'beginTimeOne',
            label: lang.beginTime,
            controlType: TimePicker,
            controlPropsMapper: (controlProps, data) => {
                controlProps.format = "HH:mm:ss";
                return controlProps;
            }
        },{
            id: 'nameOne',
            label: lang.shiftOneName
        },{
            id: 'beginTimeTwo',
            label: lang.beginTime,
            controlType: TimePicker,
            controlPropsMapper: (controlProps, data) => {
                controlProps.format = "HH:mm:ss";
                return controlProps;
            }
        },
        {
            id: 'nameTwo',
            label: lang.shiftTwoName
        },{
            id: 'beginTimeThree',
            label: lang.beginTime,
            controlType: TimePicker,
            controlPropsMapper: (controlProps, data) => {
                controlProps.format = "HH:mm:ss";
                return controlProps;
            }
        },
        {
            id: 'nameThree',
            label: lang.shiftThreeName
        }];
        let data = {
            beginTimeOne:'00:00:00',
            beginTimeTwo:'00:00:00',
            beginTimeThree:'00:00:00',
            nameOne:'',
            nameTwo:'',
            nameThree:''
        };
        switch(shiftKey){
            case "1":
                items = items.splice(0,2);
                if(shiftSetting.length){
                    data.beginTimeOne = shiftSetting[0].beginTime;
                    data.nameOne = shiftSetting[0].name;
                }
                break;
            case "2":
                items = items.splice(0,4);
                if(shiftSetting.length){
                    data.beginTimeOne = shiftSetting[0].beginTime;
                    data.nameOne = shiftSetting[0].name;
                    data. beginTimeTwo = shiftSetting[1].beginTime;
                    data.nameTwo = shiftSetting[1].name;
                }
                break;
            case "3":
                if(shiftSetting.length){
                    data.beginTimeOne = shiftSetting[0].beginTime;
                    data.nameOne = shiftSetting[0].name;
                    data.beginTimeTwo = shiftSetting[1].beginTime;
                    data.nameTwo = shiftSetting[1].name;
                    data.beginTimeThree = shiftSetting[2].beginTime;
                    data.nameThree = shiftSetting[2].name;
                }
                break;
        }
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
            shiftKey:"1"
        };
    }

    render(){
        let {lang,systemSettings} = this.props;
        let shiftKey = this.state.shiftKey;
        let shiftSetting = [];
        if(systemSettings){
            systemSettings.forEach(item => {
                if(item.key == "shift_settings"){
                    try{
                        shiftSetting = JSON.parse(item.value);
                        if(shiftSetting.length){
                            shiftKey = shiftSetting.length + '';
                        }
                    }catch(e){
                        message.error(e);
                    }
                }
            });
        }
        return (
            <div>
                <div className="v-breadcrumb-bar">{lang.shiftManagement}</div>
                <label>{lang.shiftSelect}</label>
                <Select defaultValue={shiftKey} onChange={this.handleChange.bind(this)}>
                    <Option value="1">{lang.shiftOne}</Option>
                    <Option value="2">{lang.shiftTwo}</Option>
                    <Option value="3">{lang.shiftThree}</Option>
                </Select>
                <div className="v-form-container">
                    <ShiftForm lang={lang} shiftSetting={shiftSetting} shiftKey={shiftKey} onSubmitData={this.onSubmitData.bind(this)}></ShiftForm>
                </div>
            </div>
        )
    }

    componentWillMount(){
        this.props.listSystemSettingRequest();
    }

    onSubmitData(formData, originData){
        let {shiftKey} = this.state;
        let shiftSettings = [{
            beginTime:formData.beginTimeOne,
            name:formData.nameOne
        },{
            beginTime:formData.beginTimeTwo,
            name:formData.nameTwo
        },{
            beginTime:formData.beginTimeThree,
            name:formData.nameThree
        }];
        switch(shiftKey){
            case '1':
                shiftSettings = shiftSettings.splice(0,1);
                break;
            case '2':
                shiftSettings = shiftSettings.splice(0,2);
                break;
        }
        shiftSettings = JSON.stringify(shiftSettings);
        let options = [{
            key:'shift_settings',
            value:shiftSettings
        }];
        saveSystemSettings({systemSettings:options}).then(({response,body}) => {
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