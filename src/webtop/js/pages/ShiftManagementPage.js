/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import moment from 'moment';
import { Button, message, TimePicker, Input, Select, Row, Col } from 'antd';
const Option = Select.Option;
import VForm from '../components/VForm';

import { saveSystemSettings } from '../apis/systemSettingApi';

class ShiftForm extends Component {
    constructor(props) {
        super(props);

        const formData = this.__convertShiftSettingsToFormData(this.props.shiftSettings);
        this.state = { formData };
    }

    render() {
        let { lang, shiftSettings } = this.props;
        let items = [
            {
                id: 'shiftKey',
                label: lang.shiftCount,
                required: true,
                controlType: Select,
                controlChildren: [
                    <Option key="1" value="1">
                        {lang.shiftOne}
                    </Option>,
                    <Option key="2" value="2">
                        {lang.shiftTwo}
                    </Option>,
                    <Option key="3" value="3">
                        {lang.shiftThree}
                    </Option>,
                ],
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
                    controlProps.format = 'HH:mm:ss';
                    return controlProps;
                },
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
                    controlProps.format = 'HH:mm:ss';
                    return controlProps;
                },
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
                    controlProps.format = 'HH:mm:ss';
                    return controlProps;
                },
            },
        ];
        let formData = this.state && this.state.formData;
        if (!formData) {
            formData = {
                shiftKey: '1',
                nameOne: '',
                beginTimeOne: moment('00:00:00', 'HH:mm:ss'),
                nameTwo: '',
                beginTimeTwo: moment('00:00:00', 'HH:mm:ss'),
                nameThree: '',
                beginTimeThree: moment('00:00:00', 'HH:mm:ss'),
            };
        }

        let shiftKey = formData.shiftKey;

        switch (shiftKey) {
            case '1':
                items = items.splice(0, 3);
                break;
            case '2':
                items = items.splice(0, 5);
                break;
        }
        let actions = [
            <Button type="primary" htmlType="submit" key="save">
                {lang.save}
            </Button>,
        ];

        return (
            <VForm items={items} actions={actions} data={formData} onSubmitData={this.props.onSubmitData} onChangeData={this.__hChangeData.bind(this)}></VForm>
        );
    }

    componentWillReceiveProps(nextProps) {
        if (this.props.shiftSettings !== nextProps.shiftSettings) {
            const formData = this.__convertShiftSettingsToFormData(nextProps.shiftSettings);
            this.setState({ formData });
        }
    }

    __hChangeData(changedData, originData) {
        let formData = (this.state && this.state.formData) || {};
        formData = objectUtility.assign(formData, changedData);

        this.setState({ formData });
    }

    __convertShiftSettingsToFormData(shiftSettings) {
        let formData;
        const dateFormat = 'HH:mm:ss';
        if (!shiftSettings) {
            formData = {
                shiftKey: '1',
                nameOne: '',
                beginTimeOne: moment('00:00:00', dateFormat),
                nameTwo: '',
                beginTimeTwo: moment('00:00:00', dateFormat),
                nameThree: '',
                beginTimeThree: moment('00:00:00', dateFormat),
            };
        } else {
            formData = {};
            if (shiftSettings.length && shiftSettings.length >= 1 && shiftSettings.length <= 3) {
                formData.shiftKey = shiftSettings.length.toString();
            } else {
                formData.shiftKey = '1';
            }

            switch (formData.shiftKey) {
                case '1':
                    if (shiftSettings.length) {
                        formData.beginTimeOne = shiftSettings[0] && shiftSettings[0].beginTime;
                        formData.nameOne = shiftSettings[0] && shiftSettings[0].name;
                    }
                    break;
                case '2':
                    if (shiftSettings.length) {
                        formData.beginTimeOne = shiftSettings[0] && shiftSettings[0].beginTime;
                        formData.nameOne = shiftSettings[0] && shiftSettings[0].name;
                        formData.beginTimeTwo = shiftSettings[1] && shiftSettings[1].beginTime;
                        formData.nameTwo = shiftSettings[1] && shiftSettings[1].name;
                    }
                    break;
                case '3':
                    if (shiftSettings.length) {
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
        formData.beginTimeOne = formData.beginTimeOne ? moment(formData.beginTimeOne, dateFormat) : null;
        formData.beginTimeTwo = formData.beginTimeTwo ? moment(formData.beginTimeTwo, dateFormat) : null;
        formData.beginTimeThree = formData.beginTimeThree ? moment(formData.beginTimeThree, dateFormat) : null;
        return formData;
    }
}

class ShiftManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            shiftKey: '1',
        };
    }

    render() {
        let { lang, systemSettings, appState } = this.props;
        let shiftKey = this.state.shiftKey;
        let shiftSettings = [];
        if (systemSettings) {
            systemSettings.forEach((item) => {
                if (item.key == 'shift_settings') {
                    try {
                        shiftSettings = JSON.parse(item.value);
                        if (shiftSettings.length) {
                            shiftKey = shiftSettings.length + '';
                        }
                    } catch (e) {
                        message.error(e);
                    }
                }
            });
        }

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'shift', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div className="v-only-form">
                <ShiftForm lang={lang} shiftSettings={shiftSettings} onSubmitData={this.onSubmitData.bind(this)}></ShiftForm>
            </div>
        );
    }

    componentWillMount() {
        this.props.listSystemSettingRequest();
    }

    onSubmitData(formData, originData) {
        let { shiftKey } = formData;
        let shiftSettings;
        switch (shiftKey) {
            case '1':
                shiftSettings = [
                    {
                        beginTime: formData.beginTimeOne ? formData.beginTimeOne.format('HH:mm:ss') : null,
                        name: formData.nameOne,
                    },
                ];
                break;
            case '2':
                shiftSettings = [
                    {
                        beginTime: formData.beginTimeOne ? formData.beginTimeOne.format('HH:mm:ss') : null,
                        name: formData.nameOne,
                    },
                    {
                        beginTime: formData.beginTimeTwo ? formData.beginTimeTwo.format('HH:mm:ss') : null,
                        name: formData.nameTwo,
                    },
                ];
                break;
            case '3':
                shiftSettings = [
                    {
                        beginTime: formData.beginTimeOne ? formData.beginTimeOne.format('HH:mm:ss') : null,
                        name: formData.nameOne,
                    },
                    {
                        beginTime: formData.beginTimeTwo ? formData.beginTimeTwo.format('HH:mm:ss') : null,
                        name: formData.nameTwo,
                    },
                    {
                        beginTime: formData.beginTimeThree ? formData.beginTimeThree.format('HH:mm:ss') : null,
                        name: formData.nameThree,
                    },
                ];
                break;
        }
        shiftSettings = JSON.stringify(shiftSettings);
        let options = [
            {
                name: 'shift_settings',
                value: shiftSettings,
            },
        ];
        saveSystemSettings({ settings: options })
            .then(({ response, body }) => {
                let { lang } = this.props;
                message.success(lang.saveSuccess);
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }
}

export default reduxUtility.connectComponent({
    component: ShiftManagementPage,
    stateProps: ['lang', 'appState', 'systemSettings'],
    actionProps: ['setError', 'listSystemSettingRequest'],
});
