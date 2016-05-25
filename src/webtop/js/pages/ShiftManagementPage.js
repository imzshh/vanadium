/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as typeUtility from '../utilities/typeUtility';
import DateTime from '../utilities/DateTime';
import {Button,message,TimePicker,Input,Select,Row,Col} from 'antd';
import VForm from '../components/VForm';

import {saveSystemSettings} from '../apis/systemSettingApi';

class ShiftForm extends Component {
    constructor(props) {
        super(props);

        const formData = this.__convertShiftSettingsToFormData(this.props.shiftSettings);
        this.state = {formData};
    }

    render() {
        let {lang, shiftSettings} = this.props;
        let items = [
            {
                id: 'shiftKey',
                label: lang.shiftCount,
                required: true,
                controlType: Select,
                controlChildren: [
                    <Option key="1" value="1">{lang.shiftOne}</Option>,
                    <Option key="2" value="2">{lang.shiftTwo}</Option>,
                    <Option key="3" value="3">{lang.shiftThree}</Option>
                ]
            },
            {
                id: 'nameOne',
                label: lang.shiftOneName,
                required: true,
            },
            {
                id: 'beginTimeOne',
                label: lang.beginTime,
                required: true,
                controlType: TimePicker,
                controlPropsMapper: (controlProps, data) => {
                    controlProps.format = "HH:mm:ss";
                    return controlProps;
                }
            },
            {
                id: 'nameTwo',
                label: lang.shiftTwoName,
                required: true,
            },
            {
                id: 'beginTimeTwo',
                label: lang.beginTime,
                required: true,
                controlType: TimePicker,
                controlPropsMapper: (controlProps, data) => {
                    controlProps.format = "HH:mm:ss";
                    return controlProps;
                }
            },
            {
                id: 'nameThree',
                label: lang.shiftThreeName,
                required: true,
            },
            {
                id: 'beginTimeThree',
                label: lang.beginTime,
                required: true,
                controlType: TimePicker,
                controlPropsMapper: (controlProps, data) => {
                    controlProps.format = "HH:mm:ss";
                    return controlProps;
                }
            },
        ];
        let formData = this.state && this.state.formData;
        if (!formData) {
            formData = {
                shiftKey: '1',
                nameOne:'',
                beginTimeOne:'00:00:00',
                nameTwo:'',
                beginTimeTwo:'00:00:00',
                nameThree:'',
                beginTimeThree:'00:00:00',
            };
        }

        let shiftKey = formData.shiftKey;

        switch(shiftKey){
            case "1":
                items = items.splice(0, 3);
                break;
            case "2":
                items = items.splice(0, 5);
                break;
        }
        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];


        return (
            <VForm items={items} actions={actions} data={formData} onSubmitData={this.props.onSubmitData} onChangeData={this.__hChangeData.bind(this)}></VForm>
        )
    }

    componentWillReceiveProps(nextProps) {
        if (this.props.shiftSettings !== nextProps.shiftSettings) {
            const formData = this.__convertShiftSettingsToFormData(nextProps.shiftSettings);
            this.setState({formData});
        }
    }

    __hChangeData(changedData, originData) {
        let formData = (this.state && this.state.formData) || {};
        formData = objectUtility.assign(formData, changedData);

        this.setState({formData});
    }

    __convertShiftSettingsToFormData(shiftSettings) {
        let formData;
        if (!shiftSettings) {
            formData = {
                shiftKey: '1',
                nameOne:'',
                beginTimeOne:'00:00:00',
                nameTwo:'',
                beginTimeTwo:'00:00:00',
                nameThree:'',
                beginTimeThree:'00:00:00',
            };
        } else {
            formData = {};
            if (shiftSettings.length && shiftSettings.length >=1 && shiftSettings.length <= 3) {
                formData.shiftKey = shiftSettings.length.toString();
            } else {
                formData.shiftKey = '1';
            }

            switch(formData.shiftKey){
                case "1":
                    if(shiftSettings.length){
                        formData.beginTimeOne = shiftSettings[0] && shiftSettings[0].beginTime;
                        formData.nameOne = shiftSettings[0] && shiftSettings[0].name;
                    }
                    break;
                case "2":
                    if(shiftSettings.length){
                        formData.beginTimeOne = shiftSettings[0] && shiftSettings[0].beginTime;
                        formData.nameOne = shiftSettings[0] && shiftSettings[0].name;
                        formData.beginTimeTwo = shiftSettings[1] && shiftSettings[1].beginTime;
                        formData.nameTwo = shiftSettings[1] && shiftSettings[1].name;
                    }
                    break;
                case "3":
                    if(shiftSettings.length){
                        formData.beginTimeOne = shiftSettings[0] && shiftSettings[0].beginTime;
                        formData.nameOne = shiftSettings[0] && shiftSettings[0].name;
                        formData.beginTimeTwo = shiftSettings[1] && shiftSettings[1].beginTime;
                        formData.nameTwo = shiftSettings[1] && shiftSettings[1].name;
                        formData.beginTimeThree = shiftSettings[2] && shiftSettings[2].beginTime;
                        formData.nameThree = shiftSettings[2] && shiftSettings[2].name;
                    }
                    break;
            }
        }
        return formData;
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
        let shiftSettings = [];
        if(systemSettings){
            systemSettings.forEach(item => {
                if(item.key == "shift_settings"){
                    try{
                        shiftSettings = JSON.parse(item.value);
                        if(shiftSettings.length){
                            shiftKey = shiftSettings.length + '';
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
                <div className="v-form-container">
                    <ShiftForm lang={lang} shiftSettings={shiftSettings} onSubmitData={this.onSubmitData.bind(this)}></ShiftForm>
                </div>
            </div>
        )
    }

    componentWillMount(){
        this.props.listSystemSettingRequest();
    }

    onSubmitData(formData, originData){
        let {shiftKey} = formData;
        let shiftSettings;
        switch(shiftKey){
            case '1':
                shiftSettings = [{
                    beginTime: typeUtility.isString(formData.beginTimeOne) ? formData.beginTimeOne : DateTime.format(formData.beginTimeOne, 'H:mm:ss'),
                    name:formData.nameOne
                }];
                break;
            case '2':
                shiftSettings = [{
                    beginTime: typeUtility.isString(formData.beginTimeOne) ? formData.beginTimeOne : DateTime.format(formData.beginTimeOne, 'H:mm:ss'),
                    name:formData.nameOne
                },{
                    beginTime: typeUtility.isString(formData.beginTimeTwo) ? formData.beginTimeTwo : DateTime.format(formData.beginTimeTwo, 'H:mm:ss'),
                    name:formData.nameTwo
                }];
                break;
            case '3':
                shiftSettings = [{
                    beginTime: typeUtility.isString(formData.beginTimeOne) ? formData.beginTimeOne : DateTime.format(formData.beginTimeOne, 'H:mm:ss'),
                    name:formData.nameOne
                },{
                    beginTime: typeUtility.isString(formData.beginTimeTwo) ? formData.beginTimeTwo : DateTime.format(formData.beginTimeTwo, 'H:mm:ss'),
                    name:formData.nameTwo
                },{
                    beginTime: typeUtility.isString(formData.beginTimeThree) ? formData.beginTimeThree : DateTime.format(formData.beginTimeThree, 'H:mm:ss'),
                    name:formData.nameThree
                }];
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