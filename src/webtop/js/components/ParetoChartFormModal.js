/**
 * Created by benyue.liu on 2016/11/10.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Button, Form, Modal, Radio, Checkbox, InputNumber, Input, message } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class ParetoChartFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            statisticType: 'Average',
            displayLine: 5,
            avgLine: 0.2,
            rangeLine: 0.2,
            sigmaLine: 0.2,
            sixSigmaLine: 1.33,
            cpLine: 3,
            cpkLine: 3,
            specLine: 0,
            orderByDesc: true,
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { statisticType, orderByDesc, displayLine, avgLine, rangeLine, sigmaLine, sixSigmaLine, cpLine, cpkLine, specLine } = this.state;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12, offset: 1 },
        };
        let baseLine = '';
        if (statisticType == 'Average') {
            baseLine = avgLine;
        } else if (statisticType == 'Range') {
            baseLine = rangeLine;
        } else if (statisticType == 'Sigma') {
            baseLine = sigmaLine;
        } else if (statisticType == 'SixSigma') {
            baseLine = sixSigmaLine;
        } else if (statisticType == 'CP' || statisticType == 'PP') {
            baseLine = cpLine;
        } else if (statisticType == 'CPK' || statisticType == 'PPK') {
            baseLine = cpkLine;
        } else if (statisticType == 'SPEC') {
            baseLine = specLine;
        }
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };
        return (
            <ModalControl
                maskClosable={false}
                title={lang.tendencyChartSet}
                visible={visible}
                onOk={this.handleSureFormData.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.statisticType}>
                            <RadioGroup value={statisticType} onChange={this.handleChartTypeChanged.bind(this)}>
                                <Radio style={radioStyle} key="average" value="Average">
                                    {lang.average}
                                </Radio>
                                <Radio style={radioStyle} key="range" value="Range">
                                    {lang.range}
                                </Radio>
                                <Radio style={radioStyle} key="sigma" value="Sigma">
                                    {lang.sigma}
                                </Radio>
                                <Radio style={radioStyle} key="6sigma" value="SixSigma">
                                    {lang.sixSigma}
                                </Radio>
                                <Radio style={radioStyle} key="cp" value="CP">
                                    {lang.cpValue}
                                </Radio>
                                <Radio style={radioStyle} key="pp" value="PP">
                                    {lang.ppValue}
                                </Radio>
                                <Radio style={radioStyle} key="cpk" value="CPK">
                                    {lang.cpkValue}
                                </Radio>
                                <Radio style={radioStyle} key="ppk" value="PPK">
                                    {lang.ppkValue}
                                </Radio>
                                <Radio style={radioStyle} key="spec" value="SPEC">
                                    {lang.percentageOfPass}
                                </Radio>
                            </RadioGroup>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.verticalLine}>
                            <InputNumber value={displayLine} onChange={this.handleDisplayLineChange.bind(this)} />
                            <span className="paretoPageInputNumber">%</span>
                        </Form.Item>
                        <Form.Item label={lang.baseLine} {...formItemLayout}>
                            <InputNumber value={baseLine} step={0.01} onChange={this.handleBaseLineChange.bind(this)} />
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.orderMode}>
                            <RadioGroup value={orderByDesc} onChange={this.getSortTypeValue.bind(this)}>
                                <RadioButton key="asc" value={false}>
                                    {lang.asc}
                                </RadioButton>
                                <RadioButton key="desc" value={true}>
                                    {lang.desc}
                                </RadioButton>
                            </RadioGroup>
                        </Form.Item>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { formData } = this.props;
        if (formData) {
            const { statisticType, orderByDesc, displayLine, avgLine, rangeLine, sigmaLine, sixSigmaLine, cpLine, cpkLine, specLine } = formData;
            this.setState({
                statisticType: statisticType || 'Average',
                displayLine: displayLine || 5,
                avgLine: avgLine || 0.2,
                rangeLine: rangeLine || 0.2,
                sigmaLine: sigmaLine || 0.2,
                sixSigmaLine: sixSigmaLine || 1.33,
                cpLine: cpLine || 3,
                cpkLine: cpkLine || 3,
                specLine: specLine || 0,
                orderByDesc: orderByDesc !== undefined ? orderByDesc : true,
            });
        }
    }

    handleChartTypeChanged(e) {
        this.setState({
            statisticType: e.target.value,
        });
    }

    handleDisplayLineChange(value) {
        this.setState({
            displayLine: value,
        });
    }

    getSortTypeValue(e) {
        this.setState({
            orderByDesc: e.target.value,
        });
    }

    handleBaseLineChange(value) {
        const { chartType } = this.state;
        if (chartType == 'Average') {
            this.setState({
                avgLine: value,
            });
        } else if (chartType == 'Range') {
            this.setState({
                rangeLine: value,
            });
        } else if (chartType == 'Sigma') {
            this.setState({
                sigmaLine: value,
            });
        } else if (chartType == 'SixSigma') {
            this.setState({
                sixSigmaLine: value,
            });
        } else if (chartType == 'CP' || chartType == 'PP') {
            this.setState({
                cpLine: value,
            });
        } else if (chartType == 'CPK' || chartType == 'PPK') {
            this.setState({
                cpkLine: value,
            });
        } else if (chartType == 'SPEC') {
            this.setState({
                specLine: value,
            });
        }
    }

    handleSureFormData() {
        const { onChange, onShowModal } = this.props;
        if (onChange) {
            const { statisticType, orderByDesc, displayLine, avgLine, rangeLine, sigmaLine, sixSigmaLine, cpLine, cpkLine, specLine } = this.state;
            const options = { statisticType, orderByDesc, displayLine, avgLine, rangeLine, sigmaLine, sixSigmaLine, cpLine, cpkLine, specLine };
            onChange(options);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleCancelModal() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: ParetoChartFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
