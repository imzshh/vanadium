/**
 * Created by Administrator on 2016-7-8.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card, Modal, Form, Tabs, Radio } from 'antd';

const RadioGroup = Radio.Group;
const TabPane = Tabs.TabPane;

import DeviationFormBox from '../components/DeviationFormBox';
import DistributionFormBox from '../components/DistributionFormBox';
import ModalControl from './ModalControl';
import SigmaFormBox from '../components/SigmaFormBox';
import SixSigmaFormBox from '../components/SixSigmaFormBox';
import CentreLineFormBox from '../components/CentreLineFormBox';
import ProcessControlFormBox from '../components/ProcessControlFormBox';

class AlarmConditionModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            alarmItemValue: 'deviation',
        };
    }

    render() {
        const { lang, visible, data } = this.props;
        const { alarmItemValue } = this.state;
        return (
            <ModalControl
                maskClosable={false}
                title={lang.alarmSetting}
                onOk={this.handleOk.bind(this)}
                onCancel={this.handleCancel.bind(this)}
                visible={visible}
                width={800}
            >
                <div className="v-modal-body-padding">
                    <Tabs activeKey={alarmItemValue} onChange={this.handleAlarmItemChange.bind(this)}>
                        <TabPane tab={lang.deviationAlarm} key="deviation">
                            <Form>
                                <DeviationFormBox form={this.props.form} data={data} />
                            </Form>
                        </TabPane>
                        <TabPane tab={lang.percentageAlarm} key="distribution">
                            <Form>
                                <DistributionFormBox form={this.props.form} data={data} />
                            </Form>
                        </TabPane>
                        <TabPane tab={lang.sigmaAlarm} key="Sigma">
                            <Form>
                                <SigmaFormBox form={this.props.form} data={data} />
                            </Form>
                        </TabPane>
                        <TabPane tab={lang.centreLineAlarm} key="average">
                            <Form>
                                <CentreLineFormBox form={this.props.form} data={data} />
                            </Form>
                        </TabPane>
                        <TabPane tab={lang.processControlAlarm} key="processControl">
                            <Form>
                                <ProcessControlFormBox form={this.props.form} data={data} />
                            </Form>
                        </TabPane>
                    </Tabs>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { data } = this.props;
        if (data) {
            this.setState({
                alarmItemValue: data.category,
            });
        }
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.data != this.props.data) {
            nextProps.data &&
                this.setState({
                    alarmItemValue: nextProps.data.category,
                });
        }
    }

    handleAlarmItemChange(key) {
        this.setState({
            alarmItemValue: key,
        });
    }

    handleOk() {
        const { form, onChange } = this.props;
        form.validateFields((errors, values) => {
            const data = this.getAlarmConditionData(values);
            onChange && onChange(data);
        });
    }

    handleCancel() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    getAlarmConditionData(data) {
        const { alarmItemValue } = this.state;
        if (alarmItemValue == 'deviation') {
            data = this.trimDeviationFormData(data);
        } else if (alarmItemValue == 'processControl') {
            data = this.trimProcessControlFormData(data);
        } else if (alarmItemValue == 'distribution') {
            data.limit = data.limit / 100;
        } else if (alarmItemValue == 'Sigma') {
            data = this.trimSigmaFormData(data);
        }
        return { data: data, category: alarmItemValue };
    }

    trimSigmaFormData(data) {
        const { limit, amountOfCycles } = data || {};
        return {
            limit: limit,
            amountOfCycles: amountOfCycles,
        };
    }

    trimProcessControlFormData(data) {
        return {
            limitType: data.limitType,
            lowerLimit: data.lowerLimit,
            upperLimit: data.upperLimit,
            controlMode: data.controlMode,
            amountOfGroups: data.amountOfGroups,
            capacityOfGroup: data.capacityOfGroup,
            controlSetting: {
                outOfStd: {
                    limit: data.limit,
                    enabled: data.outOfStd,
                },
                oneSide: {
                    recurrence: data.oneSideRecurrence,
                    enabled: data.oneSide,
                },
                monotonic: {
                    recurrence: data.monotonicRecurrence,
                    enabled: data.monotonic,
                },
                alternate: {
                    recurrence: data.alternateRecurrence,
                    enabled: data.alternate,
                },
                oneSideAndOutOfTwoStd: {
                    recurrence: data.oneSideAndOutOfTwoStdRecurrence,
                    backtracking: data.oneSideAndOutOfTwoStdBacktracking,
                    enabled: data.oneSideAndOutOfTwoStd,
                },
                oneSideAndOutOfOneStd: {
                    recurrence: data.oneSideAndOutOfOneStdRecurrence,
                    backtracking: data.oneSideAndOutOfOneStdBacktracking,
                    enabled: data.oneSideAndOutOfOneStd,
                },
                inOneStd: {
                    recurrence: data.inOneStdRecurrence,
                    enabled: data.inOneStd,
                },
                outOfOneStd: {
                    recurrence: data.outOfOneStdRecurrence,
                    enabled: data.outOfOneStd,
                },
            },
        };
    }

    trimDeviationFormData(data) {
        let obj = {
            upperLimitCode: data.upperLimitCode,
            lowerLimitCode: data.lowerLimitCode,
            repeatability: data.repeatability,
        };
        if (!data.upperLimitCode || data.upperLimitCode == 'null') {
            obj.upperLimit = data.upperLimit;
        }
        if (!data.lowerLimitCode || data.lowerLimitCode == 'null') {
            obj.lowerLimit = data.lowerLimit;
        }
        if (data.repeatability == 'once') {
            obj.recurrence = 1;
            obj.backtracking = 1;
        } else if (data.repeatability == 'always') {
            obj.recurrence = data.always;
            obj.backtracking = data.always;
        } else if (data.repeatability == 'probable') {
            obj.recurrence = data.subProbable;
            obj.backtracking = data.probable;
        }
        return obj;
    }
}

export default reduxUtility.connectComponent({
    component: AlarmConditionModal,
    stateProps: ['lang'],
    actionProps: [],
});
