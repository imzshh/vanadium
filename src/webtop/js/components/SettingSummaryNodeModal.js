/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Modal, Button, Form, Input, Checkbox, Radio, Select } from 'antd';
const Option = Select.Option;
const RadioGroup = Radio.Group;

import ModalControl from './ModalControl';
import SelectPartOrRegionModal from '../components/SelectPartOrRegionModal';

class SettingSummaryNodeModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectPartOrRegionModalVisible: false,
            partId: null,
            regionId: null,
        };
    }

    render() {
        const { lang, visible, data, partGroups, parts } = this.props;
        const { getFieldDecorator } = this.props.form;
        const { selectPartOrRegionModalVisible, partId, regionId } = this.state;
        let statisticTypes = [],
            querySamplesOption = {},
            qualifiedChecked = false,
            cpChecked = false,
            cpkChecked = false,
            alarmCountChecked = false;
        if (data) {
            statisticTypes = data.statisticTypes || [];
            querySamplesOption = data.querySamplesOption || {};
        }
        if (statisticTypes.indexOf('PercentageInTolerance') !== -1) {
            qualifiedChecked = true;
        }
        if (statisticTypes.indexOf('CP') !== -1) {
            cpChecked = true;
        }
        if (statisticTypes.indexOf('CPK') !== -1) {
            cpkChecked = true;
        }
        if (statisticTypes.indexOf('AmountOfAlarmMetric') !== -1) {
            alarmCountChecked = true;
        }
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 10 },
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 10, offset: 7 },
        };
        const checkboxStyle = {
            display: 'block',
        };
        const type = this.props.form.getFieldValue('targetType') || 'Node';
        let btnDisabled = false,
            currentSelected = '';
        if (type == 'Node') {
            btnDisabled = true;
        }
        if (type == 'Part' && partId) {
            currentSelected = `part_${partId}`;
        } else if (type == 'Region' && regionId) {
            currentSelected = `region_${regionId}`;
        }
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };
        const checkBoxStyle = {
            marginTop: '-15px',
        };
        const currentName = this.getPartOrRegionName(currentSelected);
        return (
            <ModalControl
                maskClosable={false}
                title={lang.summarySetting}
                visible={visible}
                onOk={this.handleSummarySettingOk.bind(this)}
                onCancel={this.handleSettingCancel.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.summaryType}>
                            {getFieldDecorator('targetType', { initialValue: data.targetType || 'Node' })(
                                <Select>
                                    <Option value="Node">{lang.node}</Option>
                                    <Option value="Part">{lang.part}</Option>
                                    <Option value="Region">{lang.region}</Option>
                                </Select>,
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayoutNotLabel}>
                            <Button style={{ width: '210px' }} onClick={this.handleSelectPartOrRegionClick.bind(this)} disabled={btnDisabled}>
                                {currentName || lang.selectPartOrRegion}
                            </Button>
                            <SelectPartOrRegionModal
                                visible={selectPartOrRegionModalVisible}
                                onSelected={this.handleGetPartOrRegionData.bind(this)}
                                nodeType={type ? type.toLocaleLowerCase() : type}
                                current={currentSelected}
                                onShowModal={this.handleShowOrHideSelectPartOrRegionModal.bind(this)}
                            />
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.title}>
                            {getFieldDecorator('title', { initialValue: data.title || '' })(<Input />)}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.statisticParams}>
                            {getFieldDecorator('qualifiedChecked', { valuePropName: 'checked', initialValue: qualifiedChecked })(
                                <Checkbox style={checkboxStyle}>{lang.percentageOfPass}</Checkbox>,
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayoutNotLabel} style={checkBoxStyle}>
                            {getFieldDecorator('cpChecked', { valuePropName: 'checked', initialValue: cpChecked })(
                                <Checkbox style={checkboxStyle}>CP</Checkbox>,
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayoutNotLabel} style={checkBoxStyle}>
                            {getFieldDecorator('cpkChecked', { valuePropName: 'checked', initialValue: cpkChecked })(
                                <Checkbox style={checkboxStyle}>CPK</Checkbox>,
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayoutNotLabel} style={checkBoxStyle}>
                            {getFieldDecorator('alarmCountChecked', { valuePropName: 'checked', initialValue: alarmCountChecked })(
                                <Checkbox style={checkboxStyle}>{lang.alarmCount}</Checkbox>,
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.sampleSet}>
                            {getFieldDecorator('querySamplePeriod', { initialValue: querySamplesOption.querySamplePeriod || 2 })(
                                <RadioGroup>
                                    <Radio style={radioStyle} key={2} value={2}>
                                        {lang.previousShift}
                                    </Radio>
                                    <Radio style={radioStyle} key={4} value={4}>
                                        {lang.previousWorkDay}
                                    </Radio>
                                    <Radio style={radioStyle} key={8} value={8}>
                                        {lang.previousWorkWeek}
                                    </Radio>
                                </RadioGroup>,
                            )}
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        this.initTargetId(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.data != this.props.data) {
            this.initTargetId(nextProps);
        }
    }

    getPartOrRegionName(currentValue) {
        let type = '',
            id = '';
        if (currentValue) {
            const values = currentValue.split('_');
            type = values[0];
            id = values[1];
        }
        const { partGroups, parts } = this.props;
        let currentName = '',
            groupName = '';
        partGroups &&
            partGroups.forEach((group) => {
                const subItems = group.get('subItems');
                subItems &&
                    subItems.forEach((item) => {
                        if (item.get('id') == id) {
                            groupName = group.get('name');
                        }
                    });
            });
        parts &&
            parts.forEach((part) => {
                if (type == 'part' && part.get('id') == id) {
                    currentName = part.get('name');
                } else if (type == 'region') {
                    const regions = part.get('regions');
                    regions &&
                        regions.forEach((item) => {
                            if (item.get('id') == id) {
                                currentName = item.get('code');
                            }
                        });
                }
            });
        return currentName;
    }

    initTargetId(nowProps) {
        const { data } = nowProps;
        if (data) {
            if (data.targetType == 'Part') {
                this.setState({
                    partId: data.targetId,
                });
            } else if (data.targetType == 'Region') {
                this.setState({
                    regionId: data.targetId,
                });
            }
        }
    }

    handleSelectPartOrRegionClick() {
        this.setState({
            selectPartOrRegionModalVisible: true,
        });
    }

    handleShowOrHideSelectPartOrRegionModal(visible) {
        this.setState({
            selectPartOrRegionModalVisible: visible,
        });
    }

    handleGetPartOrRegionData(key) {
        const targetType = this.props.form.getFieldValue('targetType');
        if (key) {
            const data = key.split('_');
            if (targetType.toUpperCase() == data[0].toUpperCase() && targetType == 'Part') {
                this.setState({
                    partId: data[1],
                    regionId: null,
                });
            } else if (targetType.toUpperCase() == data[0].toUpperCase() && targetType == 'Region') {
                this.setState({
                    partId: null,
                    regionId: data[1],
                });
            }
        }
    }

    handleSummarySettingOk() {
        const { onShowModal, onChange } = this.props;
        if (onChange) {
            this.props.form.validateFields((errors, values) => {
                const options = this.trimSummaryFormValues(values);
                onChange(options);
            });
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleSettingCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }

    trimSummaryFormValues(values) {
        const statisticTypes = [];
        const { partId, regionId } = this.state;
        let targetId = '';
        if (values.targetType == 'Part') {
            targetId = partId;
        } else if (values.targetType == 'Region') {
            targetId = regionId;
        }
        const options = {
            title: values.title,
            targetId: targetId,
            targetType: values.targetType,
            querySamplesOption: {
                querySamplePeriod: values.querySamplePeriod,
            },
        };
        if (values.qualifiedChecked) {
            statisticTypes.push('PercentageInTolerance');
        }
        if (values.cpChecked) {
            statisticTypes.push('CP');
        }
        if (values.cpkChecked) {
            statisticTypes.push('CPK');
        }
        if (values.alarmCountChecked) {
            statisticTypes.push('AmountOfAlarmMetric');
        }
        options.statisticTypes = statisticTypes;
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: SettingSummaryNodeModal,
    stateProps: ['lang', 'partGroups', 'parts'],
    actionProps: [],
});
